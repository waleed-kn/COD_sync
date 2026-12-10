const TIMEOUT_MS = 10_000;

interface CheckResult {
  name: string;
  passed: boolean;
  status: number | string;
  detail?: string;
}

async function fetchManual(url: string): Promise<Response> {
  return fetch(url, {
    method: "GET",
    redirect: "manual",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
}

async function runCheck(
  name: string,
  fn: () => Promise<{ ok: boolean; status: number | string; detail?: string }>
): Promise<CheckResult> {
  try {
    const res = await fn();
    return {
      name,
      passed: res.ok,
      status: res.status,
      detail: res.detail,
    };
  } catch (err) {
    return {
      name,
      passed: false,
      status: "ERR",
      detail: err instanceof Error ? err.message : "Request failed",
    };
  }
}

async function main() {
  const rawBase = process.argv[2]?.trim();
  if (!rawBase) {
    console.error("Usage: npx tsx scripts/smoke.ts <baseUrl>");
    console.error("Example: npm run smoke -- http://localhost:3000");
    process.exit(1);
  }

  let baseUrl: string;
  try {
    const parsed = new URL(rawBase);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      throw new Error("Protocol must be http or https");
    }
    baseUrl = rawBase.replace(/\/+$/, "");
  } catch {
    console.error(`Invalid baseUrl: "${rawBase}"`);
    process.exit(1);
  }

  const checks: CheckResult[] = [];

  // 1. GET /api/health -> 200 and {"status":"ok"}
  checks.push(
    await runCheck("GET /api/health", async () => {
      const res = await fetchManual(`${baseUrl}/api/health`);
      let body: unknown = null;
      try {
        body = await res.json();
      } catch {
        // leave null
      }
      const isOkBody =
        typeof body === "object" &&
        body !== null &&
        (body as { status?: unknown }).status === "ok";
      return {
        ok: res.status === 200 && isOkBody,
        status: res.status,
        detail: isOkBody ? '{"status":"ok"}' : "unexpected body",
      };
    })
  );

  // 2 & 7. GET / -> 200 + security headers
  let rootResponse: Response | null = null;
  checks.push(
    await runCheck("GET / (public landing)", async () => {
      rootResponse = await fetchManual(`${baseUrl}/`);
      return {
        ok: rootResponse.status === 200,
        status: rootResponse.status,
      };
    })
  );

  // 3. GET /pricing -> 200 and contains Free, Basic, Standard
  checks.push(
    await runCheck("GET /pricing", async () => {
      const res = await fetchManual(`${baseUrl}/pricing`);
      const text = await res.text();
      const hasPlans =
        text.includes("Free") &&
        text.includes("Basic") &&
        text.includes("Standard");
      return {
        ok: res.status === 200 && hasPlans,
        status: res.status,
        detail: hasPlans ? "Free/Basic/Standard found" : "missing plan names",
      };
    })
  );

  // 4. GET /login and /register -> 200
  for (const route of ["/login", "/register"]) {
    checks.push(
      await runCheck(`GET ${route}`, async () => {
        const res = await fetchManual(`${baseUrl}${route}`);
        return { ok: res.status === 200, status: res.status };
      })
    );
  }

  // 5. Protected routes redirect to /login when logged out
  for (const route of ["/dashboard", "/orders", "/capture", "/reconcile"]) {
    checks.push(
      await runCheck(`GET ${route} (logged out redirect)`, async () => {
        const res = await fetchManual(`${baseUrl}${route}`);
        const location = res.headers.get("location") ?? "";
        const isRedirect = res.status >= 300 && res.status < 400;
        const pointsToLogin = location.includes("/login");
        return {
          ok: isRedirect && pointsToLogin,
          status: res.status,
          detail: location ? `Location: ${location}` : "missing Location header",
        };
      })
    );
  }

  // 6. GET /api/auth/providers -> 200 and mentions "credentials"
  checks.push(
    await runCheck("GET /api/auth/providers", async () => {
      const res = await fetchManual(`${baseUrl}/api/auth/providers`);
      const text = await res.text();
      const hasCreds = text.toLowerCase().includes("credentials");
      return {
        ok: res.status === 200 && hasCreds,
        status: res.status,
        detail: hasCreds ? "credentials provider present" : "credentials missing",
      };
    })
  );

  // 7. Security headers on /
  checks.push(
    await runCheck("Security headers on /", async () => {
      const res = rootResponse ?? (await fetchManual(`${baseUrl}/`));
      const xcto = res.headers.get("x-content-type-options") ?? "";
      const xfo = res.headers.get("x-frame-options") ?? "";
      const ok =
        xcto.toLowerCase() === "nosniff" && xfo.toUpperCase() === "DENY";
      return {
        ok,
        status: res.status,
        detail: `x-content-type-options=${xcto || "missing"}, x-frame-options=${xfo || "missing"}`,
      };
    })
  );

  // 8. Sample CSV downloads -> 200
  for (const csvRoute of ["/sample-orders.csv", "/sample-settlement.csv"]) {
    checks.push(
      await runCheck(`GET ${csvRoute}`, async () => {
        const res = await fetchManual(`${baseUrl}${csvRoute}`);
        return { ok: res.status === 200, status: res.status };
      })
    );
  }

  let failed = 0;
  for (const check of checks) {
    const label = check.passed ? "PASS" : "FAIL";
    const suffix = check.detail ? ` (${check.detail})` : "";
    console.log(`[${label}] ${check.status} ${check.name}${suffix}`);
    if (!check.passed) failed += 1;
  }

  console.log(
    `\nSmoke summary: ${checks.length - failed}/${checks.length} passed`
  );

  if (failed > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("Smoke check error:", err instanceof Error ? err.message : err);
  process.exit(1);
});
