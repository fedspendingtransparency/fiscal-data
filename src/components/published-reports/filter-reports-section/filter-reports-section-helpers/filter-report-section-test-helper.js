import fetchMock from 'fetch-mock';

export const apiMock = {
  apiId: 302,
  dateFiled: 'recordDate',
  earliestDate: '2024-07-04',
  latestDate: '2024-07-01',
  tableName: 'mockTable',
  endpoint: 'v1/accounting/od/auctions_query',
};

export const apiMock2 = {
  apiId: 303,
  dateFiled: 'recordDate',
  earliestDate: '2024-07-04',
  latestDate: '2024-07-01',
  tableName: 'mockTableUpdated',
  endpoint: 'v1/accounting/od/auctions_query_updated',
};

export const mockReportMetadata = {
  report_date: '2025-10-27',
  report_group_id: '24',
  report_group_sort_order_nbr: '5',
};

const baseUrl = 'https://www.transparency.treasury.gov/services';
const publishedReportUrl = `${baseUrl}/dtg/publishedfiles?dataset_id=015-BFS-2014Q3-051`;
const filter1 = encodeURIComponent(`auction_date:eq:2024-06-30,account:eq:1234`);
const filter2 = encodeURIComponent(`auction_date:eq:2024-06-30,account:eq:5678`);

export const mockResponses = () => {
  fetchMock
    .mockGlobal()
    .route(`${publishedReportUrl}&path_contains=1234202406`, {})
    .route(`begin:${baseUrl}/api/fiscal_service/v1/accounting/od/auctions_query?filter=${filter1}`, {
      data: [
        {
          pdf_filenm_announcemt: 'A_20251023_2.pdf',
          pdf_filenm_comp_results: 'R_20251027_1.pdf',
          pdf_filenm_noncomp_results: 'null',
          xml_filenm_announcemt: 'null',
          xml_filenm_comp_results: 'R_20251027_1.xml',
        },
      ],
    })
    .route(`begin:${baseUrl}/api/fiscal_service/v1/accounting/od/auctions_query?filter=${filter2}`, {
      data: [],
    })
    .route(`begin:${baseUrl}/api/fiscal_service/v1/accounting/od/auctions_query_updated?filter=${filter2}`, {
      data: [
        {
          pdf_filenm_announcemt: 'A_20261023_2.pdf',
          pdf_filenm_comp_results: 'R_20261027_1.pdf',
          pdf_filenm_noncomp_results: 'null',
          xml_filenm_announcemt: 'null',
          xml_filenm_comp_results: 'R_20261027_1.xml',
        },
      ],
    })
    .route(`${publishedReportUrl}&path_contains=spec-ann-no-cusip`, [
      {
        ...mockReportMetadata,
        path: '/static-data/published-reports/auctions-query/spec-ann-no-cusip/A_20251027_1.pdf',
        report_group_desc: 'Special Announcement (.pdf)',
      },
    ])
    .route(`${publishedReportUrl}&path_contains=${encodeURIComponent('/A_20251023_2.pdf')}`, [
      {
        ...mockReportMetadata,
        path: '/static-data/published-reports/auctions-query/results/A_20251023_1.pdf',
        report_group_desc: 'Auction Announcement (.pdf)',
      },
    ])
    .route(`${publishedReportUrl}&path_contains=${encodeURIComponent('/R_20251027_1.pdf')}`, [
      {
        ...mockReportMetadata,
        path: '/static-data/published-reports/auctions-query/results/R_20251027_1.pdf',
        report_group_desc: 'Auction Results (.pdf)',
      },
    ])
    .route(`${publishedReportUrl}&path_contains=${encodeURIComponent('/R_20251027_1.xml')}`, [
      {
        ...mockReportMetadata,
        path: '/static-data/published-reports/auctions-query/results/R_20251027_1.xml',
        report_group_desc: 'Auction Results (.xml)',
      },
    ])
    .route(`begin:${publishedReportUrl}&path_contains=${encodeURIComponent('/A_20261023_2.pdf')}`, [
      {
        ...mockReportMetadata,
        path: '/static-data/published-reports/auctions-query/results/A_20261023_1.pdf',
        report_group_desc: 'Auction Announcement (.pdf)',
      },
    ])
    .route(`${publishedReportUrl}&path_contains=${encodeURIComponent('/R_20261027_1.pdf')}`, [
      {
        ...mockReportMetadata,
        path: '/static-data/published-reports/auctions-query/results/R_20261027_1.pdf',
        report_group_desc: 'Auction Results (.pdf)',
      },
    ])
    .route(`${publishedReportUrl}&path_contains=${encodeURIComponent('/R_20261027_1.xml')}`, [
      {
        ...mockReportMetadata,
        path: '/static-data/published-reports/auctions-query/results/R_20261027_1.xml',
        report_group_desc: 'Auction Results (.xml)',
      },
    ])
    .head(`/static-data/published-reports/auctions-query/results/A_20251023_1.pdf`, [{}])
    .head(`/static-data/published-reports/auctions-query/results/R_20251027_1.pdf`, [{}])
    .head(`/static-data/published-reports/auctions-query/results/R_20251027_1.xml`, [{}])
    .head(`/static-data/published-reports/auctions-query/results/A_20261023_1.pdf`, [{}])
    .head(`/static-data/published-reports/auctions-query/results/R_20261027_1.pdf`, [{}])
    .head(`/static-data/published-reports/auctions-query/results/R_20261027_1.xml`, [{}]);
};
