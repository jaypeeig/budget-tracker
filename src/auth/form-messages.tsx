/** Live regions: present from the first render so screen readers announce later changes. */
export function FormMessages({
  error,
  code,
  status,
}: {
  error?: string;
  /** A stable error code the person can quote. */
  code?: string;
  status?: string;
}) {
  return (
    <>
      <div role="alert">
        {error ? (
          <p className="text-destructive text-base">
            {error}
            {code ? (
              <>
                {" "}
                <span className="text-muted-foreground">
                  Error code: <code>{code}</code>
                </span>
              </>
            ) : null}
          </p>
        ) : null}
      </div>
      <output className="block">{status ? <p className="text-base">{status}</p> : null}</output>
    </>
  );
}
