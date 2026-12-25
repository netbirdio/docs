import Head from 'next/head'
import { Button } from '@/components/Button'

export default function NotFound() {
  return (
    <>
      <Head>
        <title>Page not found · Netbird Docs</title>
      </Head>
      <h1>Page not found</h1>
      <p>
        This link may be out of date. Search the docs or return to the
        introduction to find your guide.
      </p>
      <Button href="/" arrow="right">
        Go to Netbird docs
      </Button>
    </>
  )
}
