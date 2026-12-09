import React from 'react';
import PropTypes from 'prop-types';
import { ENV_ID } from 'gatsby-env-variables';

const qualtricsSnippet = `(function(){var g=function(g){
this.go=function(){var a=document.createElement("script");a.type="text/javascript";a.src=g;document.body&&document.body.appendChild(a)};
this.start=function(){var t=this;"complete"!==document.readyState?window.addEventListener?window.addEventListener("load",function(){t.go()},!1):window.attachEvent&&window.attachEvent("onload",function(){t.go()}):t.go()};};
try{(new g("https://zn3hlyiur6hmetihr-fiscalservice.gov1.siteintercept.qualtrics.com/SIE/?Q_ZID=ZN_3HLyIUR6hmetIhr")).start()}catch(i){}})();`;

export default function HTML(props) {
  const isDev = ENV_ID === 'dev';

  return (
    <html {...props.htmlAttributes} lang={'en'}>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="x-ua-compatible" content="ie=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="google-site-verification" content="google0d97ddb72bf2a701.html" />
        {!isDev && (
          <script
            src={`https://eex-gateway.voc.ttecgov.us/sites/fiscaldata/${ENV_ID === 'production' ? 'production' : 'staging'}/gateway.min.js`}
            type="text/javascript"
            async
            data-vendor="fs"
            data-role="gateway"
          />
        )}
        {props.headComponents}
      </head>
      <body {...props.bodyAttributes}>
        {props.preBodyComponents}
        <div key={`body`} id="___gatsby" dangerouslySetInnerHTML={{ __html: props.body }} />
        {props.postBodyComponents}
        {isDev && (
          <>
            <script type="text/javascript" dangerouslySetInnerHTML={{ __html: qualtricsSnippet }} />
            <div id="ZN_3HLyIUR6hmetIhr" />
          </>
        )}
      </body>
    </html>
  );
}

HTML.propTypes = {
  htmlAttributes: PropTypes.object,
  headComponents: PropTypes.array,
  bodyAttributes: PropTypes.object,
  preBodyComponents: PropTypes.array,
  body: PropTypes.string,
  postBodyComponents: PropTypes.array,
};
