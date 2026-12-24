import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom';
import { Button } from '@mantine/core';
import { NotFound, RouteStatus } from './RouteStatus';

function errorMessage(error: unknown): string {
  if (isRouteErrorResponse(error)) {
    return `${error.status} ${error.statusText}`.trim();
  }
  if (error instanceof Error) {
    return error.message || error.name;
  }
  return typeof error === 'string' && error ? error : 'Unknown error';
}

/** Route `errorElement`: a 404 shows the not-found screen, anything else the crash screen. */
export function RouteError() {
  const error = useRouteError();

  if (isRouteErrorResponse(error) && error.status === 404) {
    return <NotFound standalone />;
  }

  return (
    <RouteStatus
      standalone
      status="Error"
      title="This page hit an error"
      description="Something went wrong while showing this page. Reloading usually fixes it; if it keeps happening, send this message to whoever maintains the console."
      detail={errorMessage(error)}
      actions={
        <>
          <Button variant="default" onClick={() => window.location.reload()}>
            Reload page
          </Button>
          <Button component={Link} to="/admin" reloadDocument>
            Back to the console
          </Button>
        </>
      }
    />
  );
}
