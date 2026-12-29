import { NextResponse, type NextRequest } from 'next/server';
import { updateSession } from '@/utils/supabase/middleware';
import { resolveSite } from '@/lib/site-routing';

// Multi-domain routing:
//   sulavs.com.np        -> SulavS master hub
//   learn.sulavs.com.np  -> existing Learn With Sulav app
//   agency/exam legacy   -> redirects to learn.sulavs.com.np/agency or /exam
export async function middleware(req: NextRequest) {
  const { refreshedCookies, user } = await updateSession(req);
  const url = req.nextUrl.clone();
  const requestedSite = url.searchParams.get('site');
  const cookieSite = req.cookies.get('lsw_site')?.value;
  const site = resolveSite(req.headers.get('host'), requestedSite || cookieSite);

  const host = req.headers.get('host')?.split(':')[0]?.toLowerCase().replace(/\.$/, '') || '';
  const rootDomain = (process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'sulavs.com.np').replace(/^www\./i, '').toLowerCase();
  const isRootHost = host === rootDomain || host === `www.${rootDomain}`;
  const learnHost = `learn.${rootDomain}`;

  if (host === `agency.${rootDomain}`) {
    const destination = new URL(`/agency${url.pathname === '/' ? '' : url.pathname}${url.search}`, `https://${learnHost}`);
    return NextResponse.redirect(destination, 301);
  }
  if (host === `exam.${rootDomain}`) {
    const destination = new URL(`/exam${url.pathname === '/' ? '' : url.pathname}${url.search}`, `https://${learnHost}`);
    return NextResponse.redirect(destination, 301);
  }

  if (host === learnHost) {
    let internalPath: string;
    if (url.pathname === '/' || url.pathname === '/home') {
      internalPath = '/sites/root';
    } else if (url.pathname === '/agency' || url.pathname.startsWith('/agency/')) {
      internalPath = `/sites/agency${url.pathname === '/agency' ? '' : url.pathname.slice('/agency'.length)}`;
    } else if (url.pathname === '/exam' || url.pathname.startsWith('/exam/')) {
      internalPath = `/sites/exam${url.pathname === '/exam' ? '' : url.pathname.slice('/exam'.length)}`;
    } else {
      internalPath = `/sites/root${url.pathname}`;
    }
    url.pathname = internalPath;
    const response = NextResponse.rewrite(url, { request: req });
    refreshedCookies.forEach(({ name, value, ...options }) => response.cookies.set(name, value, options));
    return response;
  }

  const legacyLearnPaths = /^\/(?:free-mock|blog(?:\/.*)?|privacy|terms|reset-password|agents(?:\/.*)?)$/i;
  if (isRootHost && legacyLearnPaths.test(url.pathname)) {
    return NextResponse.redirect(new URL(`${url.pathname}${url.search}`, `https://${learnHost}`), 301);
  }

  if (isRootHost && /^\/(?:admin|corporate-admin)(?:\/.*)?$/i.test(url.pathname)) {
    const isAdminLoginPage = url.pathname === '/admin' || url.pathname === '/admin/';
    const isAdminSubRoute =
      (url.pathname.startsWith('/admin/') && !isAdminLoginPage) ||
      url.pathname === '/corporate-admin' ||
      url.pathname.startsWith('/corporate-admin/');

    if (isAdminSubRoute && !user) {
      const loginUrl = req.nextUrl.clone();
      loginUrl.pathname = '/admin';
      loginUrl.search = '';
      const redirectRes = NextResponse.redirect(loginUrl);
      refreshedCookies.forEach(({ name, value, ...options }) => redirectRes.cookies.set(name, value, options));
      return redirectRes;
    }

    if (isAdminLoginPage && user) {
      const dashUrl = req.nextUrl.clone();
      dashUrl.pathname = '/admin/dashboard';
      dashUrl.search = '';
      const redirectRes = NextResponse.redirect(dashUrl);
      refreshedCookies.forEach(({ name, value, ...options }) => redirectRes.cookies.set(name, value, options));
      return redirectRes;
    }
  }

  if (isRootHost && (url.pathname === '/' || url.pathname === '/sulavs')) {
    url.pathname = '/sulavs';
    const response = NextResponse.rewrite(url, { request: req });
    refreshedCookies.forEach(({ name, value, ...options }) => response.cookies.set(name, value, options));
    return response;
  }
  if (isRootHost && /^\/brand(?:\/.*)?$/.test(url.pathname)) {
    url.pathname = url.pathname;
    const response = NextResponse.rewrite(url, { request: req });
    refreshedCookies.forEach(({ name, value, ...options }) => response.cookies.set(name, value, options));
    return response;
  }
  if (isRootHost && /^\/(?:insurance|govt-services|real-estate|travel-visa|home-care|nri-services|tech-it)$/.test(url.pathname)) {
    const response = NextResponse.rewrite(url, { request: req });
    refreshedCookies.forEach(({ name, value, ...options }) => response.cookies.set(name, value, options));
    return response;
  }
  const isAgencyHost = host === `agency.${rootDomain}`;
  const portfolioSlug = url.pathname.match(/^\/([a-z0-9.-]+)\/?$/i)?.[1];
  const isPortfolioPath = isAgencyHost && Boolean(portfolioSlug) && !['billing', 'login', 'signup', 'api'].includes(portfolioSlug.toLowerCase());
  const portalPath = site === 'exam' && url.pathname === '/exam' ? '/' : url.pathname;
  const isSharedRootPath = /^\/(?:free-mock|brand|corporate-admin|blog(?:\/.*)?|privacy|terms|reset-password|agents(?:\/.*)?)$/i.test(url.pathname);

  const response = url.pathname.startsWith('/sites')
    ? NextResponse.redirect(new URL('/', req.url))
    : (() => {
      url.pathname = isPortfolioPath
        ? `/sites/root/agents/${portfolioSlug}`
        : isSharedRootPath
          ? `/sites/root${url.pathname}`
          : `/sites/${site}${portalPath === '/' ? '' : portalPath}`;
      return NextResponse.rewrite(url, { request: req });
    })();

  if (requestedSite && ['root', 'agency', 'exam', 'admin'].includes(requestedSite)) {
    response.cookies.set('lsw_site', requestedSite, { path: '/', httpOnly: false, sameSite: 'lax' });
  }

  refreshedCookies.forEach(({ name, value, ...options }) => response.cookies.set(name, value, options));
  return response;
}

export const config = { matcher: ['/((?!api|_next/static|_next/image|favicon.ico|sitemap\\.xml$|.*\\.(?:avif|css|csv|eot|gif|ico|jpe?g|js|json|map|pdf|png|svg|txt|webmanifest|webp|woff2?)$).*)'] };
