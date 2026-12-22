import { fireEvent, render, waitFor, waitForElementToBeRemoved } from '@testing-library/react';
import React from 'react';
import TotalRevenueChart from './total-revenue-chart';
import fetchMock from 'fetch-mock';
import { determineBEAFetchResponse } from '../../../../../../../utils/mock-utils';
import {
  mockBeaGDPData,
  mockBeaGDPDataForRevenueChart,
  mockCallOutData,
  mockCpiDataset,
  mockRevenueData,
  mockRevenueData_decreased,
  mockRevenueData_NoChange,
} from '../../../../../explainer-test-helper';
import Analytics from '../../../../../../../utils/analytics/analytics';
import { ErrorBoundary } from 'react-error-boundary';
import { useInView } from 'react-intersection-observer';

class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

jest.mock('react-intersection-observer', () => ({
  useInView: jest.fn().mockReturnValue({ ref: jest.fn(), inView: false }),
}));

jest.mock('recharts', () => {
  const RechartsModule = jest.requireActual('recharts');
  return {
    ...RechartsModule,
    ResponsiveContainer: ({ children }) => (
      <RechartsModule.ResponsiveContainer width={100} height={100}>
        {children}
      </RechartsModule.ResponsiveContainer>
    ),
  };
});

jest.useFakeTimers();
describe('Total Revenue Chart', () => {
  window.ResizeObserver = ResizeObserver;
  window.dataLayer = window.dataLayer || [];
  const datalayerSpy = jest.spyOn(window.dataLayer, 'push');

  beforeAll(() => {
    fetchMock
      .mockGlobal()
      .route(
        `begin:v1/accounting/mts/mts_table_5?fields=current_fytd_net_outly_amt,record_date,record_fiscal_year&filter=line_code_nbr:eq:5691,record_calendar_month:eq:09&sort=record_date&page[size]=1`,
        mockCallOutData
      )
      .route(
        `begin:v1/accounting/mts/mts_table_5?fields=current_fytd_net_outly_amt,record_date,record_fiscal_year&filter=line_code_nbr:eq:5691,record_calendar_month:eq:09&sort=record_datet`,
        mockRevenueData
      );
    determineBEAFetchResponse(jest, mockRevenueData);
  });

  afterAll(() => {
    fetchMock.hardReset();
  });

  const mockPageFunction = () => {
    return null;
  };

  it('chart fires on mouse over leave - for percentage of GDP', async () => {
    const { findAllByText, getByText, findByTestId } = render(
      <ErrorBoundary>
        <TotalRevenueChart cpiDataByYear={mockCpiDataset} beaGDPData={mockBeaGDPDataForRevenueChart} copyPageData={mockPageFunction} />
      </ErrorBoundary>
    );
    await waitForElementToBeRemoved(() => getByText('Loading...'));
    const totalRevenue = await findAllByText('Total Revenue');
    expect(totalRevenue.length).toBe(3);

    const chart = await findByTestId('totalRevenueChartParent');
    fireEvent.mouseOver(chart);
    fireEvent.mouseLeave(chart);
    expect(getByText('2022')).toBeInTheDocument();
  });

  it('chart fires on mouse over leave - for total revenue', async () => {
    const { findAllByText, getByText, findByTestId } = render(
      <ErrorBoundary>
        <TotalRevenueChart cpiDataByYear={mockCpiDataset} beaGDPData={mockBeaGDPDataForRevenueChart} copyPageData={mockPageFunction} />
      </ErrorBoundary>
    );
    await waitForElementToBeRemoved(() => getByText('Loading...'));
    const totalRevenue = await findAllByText('Total Revenue');
    expect(totalRevenue.length).toBe(3);
    const chart = await findByTestId('totalRevenueChartParent');
    fireEvent.mouseOver(chart);
    fireEvent.mouseLeave(chart);
    expect(getByText('2022')).toBeInTheDocument();
  });

  it('chart fires ga4 event on mouse over', async () => {
    const fetchSpy = jest.spyOn(global, 'fetch');
    const { findByRole } = render(
      <ErrorBoundary>
        <TotalRevenueChart cpiDataByYear={mockCpiDataset} beaGDPData={mockBeaGDPData} copyPageData={mockPageFunction} />
      </ErrorBoundary>
    );
    await waitFor(() => expect(fetchSpy).toHaveBeenCalled);
    const chart = await findByRole('presentation');
    expect(chart).toBeInTheDocument();
    fireEvent.mouseOver(chart);
    jest.runAllTimers();
    expect(datalayerSpy).toHaveBeenCalledWith({
      event: 'chart-hover-total-revenue',
    });
    fireEvent.mouseLeave(chart);
  });

  it('calls the appropriate analytics event when selecting ChartToggle', async () => {
    const fetchSpy = jest.spyOn(global, 'fetch');
    const spy = jest.spyOn(Analytics, 'event');
    const { findByTestId } = render(
      <ErrorBoundary>
        <TotalRevenueChart cpiDataByYear={mockCpiDataset} beaGDPData={mockBeaGDPData} copyPageData={mockPageFunction} />
      </ErrorBoundary>
    );
    await waitFor(() => expect(fetchSpy).toHaveBeenCalled);
    expect(await findByTestId('totalRevenueChartParent')).toBeInTheDocument();
    expect(await findByTestId('leftChartToggle')).toBeInTheDocument();
    fireEvent.click(await findByTestId('leftChartToggle'));
    expect(spy).toHaveBeenCalledWith({
      action: 'Chart Toggle',
      category: 'Explainers',
      label: 'Revenue - Total Revenue / Revenue Percentage of GDP',
    });
    spy.mockClear();
  });

  it('renders the calloutText', async () => {
    const fetchSpy = jest.spyOn(global, 'fetch');
    const { findByText } = render(
      <ErrorBoundary>
        <TotalRevenueChart cpiDataByYear={mockCpiDataset} beaGDPData={mockBeaGDPData} copyPageData={mockPageFunction} />
      </ErrorBoundary>
    );
    await waitFor(() => expect(fetchSpy).toHaveBeenCalled);
    //If this is set, that means all 3 API calls were sucessful.
    expect(await findByText('Since 2015, the Revenue-to-GDP ratio has increased from 18% to 20%.', { exact: false })).toBeInTheDocument();
  });

  it('sends the page a formatted percentage for revenueRatio, not the raw ratio', async () => {
    const copyPageData = jest.fn();
    const { findByText } = render(
      <ErrorBoundary>
        <TotalRevenueChart cpiDataByYear={mockCpiDataset} beaGDPData={mockBeaGDPData} copyPageData={copyPageData} />
      </ErrorBoundary>
    );
    await findByText('Since 2015, the Revenue-to-GDP ratio has increased from 18% to 20%.', { exact: false });
    expect(copyPageData).toHaveBeenCalledWith(expect.objectContaining({ revenueRatio: '20%' }));
  });

  it('renders the chart', async () => {
    const fetchSpy = jest.spyOn(global, 'fetch');
    const { findByTestId } = render(
      <ErrorBoundary>
        <TotalRevenueChart cpiDataByYear={mockCpiDataset} beaGDPData={mockBeaGDPData} copyPageData={mockPageFunction} />
      </ErrorBoundary>
    );
    await waitFor(() => expect(fetchSpy).toHaveBeenCalled);
    expect(await findByTestId('totalRevenueChartParent')).toBeInTheDocument();
  });

  it('renders the chart markers and data header labels', async () => {
    useInView.mockReturnValue({ ref: jest.fn(), inView: true });
    const { findAllByText, getByText, findByText, findByTestId } = render(
      <ErrorBoundary>
        <TotalRevenueChart cpiDataByYear={mockCpiDataset} beaGDPData={mockBeaGDPData} copyPageData={mockPageFunction} />
      </ErrorBoundary>
    );
    await waitForElementToBeRemoved(() => getByText('Loading...'));
    const chart = await findByTestId('revenueLineChart');
    expect(chart).toBeInTheDocument();
    expect(await findAllByText('Total Revenue')).toHaveLength(3);
    expect(await findAllByText('GDP')).toHaveLength(2);
    expect(await findByText('Fiscal Year')).toBeInTheDocument();
  });

  it('renders the chart headers', async () => {
    const fetchSpy = jest.spyOn(global, 'fetch');
    const { findByText } = render(
      <ErrorBoundary>
        <TotalRevenueChart cpiDataByYear={mockCpiDataset} beaGDPData={mockBeaGDPData} copyPageData={mockPageFunction} />
      </ErrorBoundary>
    );
    await waitFor(() => expect(fetchSpy).toHaveBeenCalled);

    expect(await findByText('Federal Revenue and the U.S. Economy (GDP), FY 2015 – 2022', { exact: false })).toBeInTheDocument();
    expect(await findByText('Inflation Adjusted - 2022 Dollars', { exact: false })).toBeInTheDocument();
  });

  it('enables revenue hover after timer ends', async () => {
    jest.useFakeTimers();
    useInView.mockReturnValue({ ref: jest.fn(), inView: true });

    const fetchSpy = jest.spyOn(global, 'fetch');
    const { findByTestId } = render(
      <ErrorBoundary>
        <TotalRevenueChart cpiDataByYear={mockCpiDataset} beaGDPData={mockBeaGDPData} copyPageData={mockPageFunction} />
      </ErrorBoundary>
    );
    await waitFor(() => expect(fetchSpy).toHaveBeenCalled);
    const revenueLineChart = await findByTestId('revenueLineChart');
    expect(revenueLineChart).toHaveStyle('pointer-events: none');
    jest.advanceTimersByTime(7000);
    await waitFor(() => expect(revenueLineChart).toHaveStyle('pointer-events: auto'));
  });
});

describe('Total Revenue Chart Revenue-to-GDP Ratio Decreased', () => {
  beforeAll(() => {
    fetchMock
      .mockGlobal()
      .route(
        `begin:v1/accounting/mts/mts_table_5?fields=current_fytd_net_outly_amt,record_date,record_fiscal_year&filter=line_code_nbr:eq:5691,record_calendar_month:eq:09&sort=record_date`,
        mockRevenueData_decreased
      );
    determineBEAFetchResponse(jest, mockRevenueData_decreased);
  });

  afterAll(() => {
    fetchMock.hardReset();
  });

  const mockPageFunction = () => {
    return null;
  };

  it('renders the calloutText', async () => {
    const fetchSpy = jest.spyOn(global, 'fetch');
    const { findByText } = render(
      <ErrorBoundary>
        <TotalRevenueChart cpiDataByYear={mockCpiDataset} beaGDPData={mockBeaGDPData} copyPageData={mockPageFunction} />
      </ErrorBoundary>
    );
    await waitFor(() => expect(fetchSpy).toHaveBeenCalled);
    //If this is set, that means all 3 API calls were sucessful.
    expect(await findByText('Since 2015, the Revenue-to-GDP ratio has decreased from 25% to 13%.', { exact: false })).toBeInTheDocument();
  });
});

describe('Total Revenue Chart Revenue-to-GDP Ratio No Change', () => {
  beforeAll(() => {
    fetchMock
      .mockGlobal()
      .route(
        `begin:v1/accounting/mts/mts_table_5?fields=current_fytd_net_outly_amt,record_date,record_fiscal_year&filter=line_code_nbr:eq:5691,record_calendar_month:eq:09&sort=record_date`,
        mockRevenueData_NoChange
      );
    determineBEAFetchResponse(jest, mockRevenueData_NoChange);
  });

  afterAll(() => {
    fetchMock.hardReset();
  });

  const mockPageFunction = () => {
    return null;
  };

  it('renders the calloutText', async () => {
    const fetchSpy = jest.spyOn(global, 'fetch');
    const { findByText, findByTestId } = render(
      <ErrorBoundary>
        <TotalRevenueChart cpiDataByYear={mockCpiDataset} beaGDPData={mockBeaGDPData} copyPageData={mockPageFunction} />
      </ErrorBoundary>
    );
    await waitFor(() => expect(fetchSpy).toHaveBeenCalled);
    await findByTestId('totalRevenueChartParent');
    //If this is set, that means all 3 API calls were sucessful.
    expect(await findByText('Since 2015, the Revenue-to-GDP ratio has not changed, remaining at 20%.', { exact: false })).toBeInTheDocument();
  });
});
