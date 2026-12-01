import Link from 'next/link';

export default function NotFound() {
  return <main id="main" className="container section" tabIndex={-1}>
    <p className="eyebrow">404 / Page not found</p>
    <h1>Let’s get you back on track.</h1>
    <Link className="button primary" href="/">Back to portfolio</Link>
  </main>;
}
