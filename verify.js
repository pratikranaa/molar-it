/* Instant Proof instrument for molar.it/verify — React 18 UMD */
(function () {
  const { useCallback, useEffect, useRef, useState } = React;
  const APP_URL = "https://app.molar.it";
  const PHASES = ["URL", "Browser", "Screenshot", "Result"];
  const RUN_LIMIT_MS = 2 * 60 * 1000;
  // The execution ceiling does not include the service's final evidence check.
  const RESULT_VERIFICATION_MS = 2 * 60 * 1000;
  const DELIVERY_GRACE_MS = 10 * 1000;
  const POLL_WINDOW_MS = RUN_LIMIT_MS + RESULT_VERIFICATION_MS + DELIVERY_GRACE_MS;
  const TRANSIENT_STATUSES = new Set([408, 425, 429, 500, 502, 503, 504]);
  const TERMINAL_STATUSES = new Set(["completed", "failed", "claimed", "cancelled", "error"]);
  const COOLDOWN_KEY = "molar.public-check.retry-at";
  const SHARE_TOKEN = /^molar_share_[A-Za-z0-9_-]{32,}$/;

  async function readJson(response) {
    return response.json();
  }

  async function fetchBounded(input, init, parentSignal, timeoutMs, consume) {
    if (parentSignal.aborted) {
      throw new DOMException("The request was aborted.", "AbortError");
    }
    const requestController = new AbortController();
    const timeout = setTimeout(() => requestController.abort(), timeoutMs);
    const abortRequest = () => requestController.abort();
    parentSignal.addEventListener("abort", abortRequest, { once: true });
    try {
      const response = await fetch(input, { ...init, signal: requestController.signal });
      return consume ? await consume(response) : response;
    } finally {
      clearTimeout(timeout);
      parentSignal.removeEventListener("abort", abortRequest);
    }
  }

  function customerStartError(body, status) {
    const code = body && typeof body.error === "string" ? body.error : "";
    if (code === "instant_proof_in_progress") {
      return "A check is already running in this browser. Wait for it to finish, then try again.";
    }
    if (code === "target_authorization_failed" || code === "target_not_allowed") {
      return "That target could not be authorized. Use a public URL you are allowed to test.";
    }
    if (code === "invalid_json" || code === "invalid_proof_input") {
      return "Check the URL and description, then try again.";
    }
    if (status >= 500 || code === "instant_proof_unavailable") {
      return "Browser checks are temporarily unavailable. Try again in a moment.";
    }
    return "The browser check could not start. Check the public URL and try again.";
  }

  function readCooldown() {
    try {
      const until = Number(sessionStorage.getItem(COOLDOWN_KEY));
      return Number.isFinite(until) && until > Date.now() ? until : 0;
    } catch { return 0; }
  }

  // Retry-After permits delay seconds or an HTTP date (RFC 9110, section 10.2.3).
  function retryDeadline(response, body) {
    const header = response.headers.get("Retry-After");
    if (header && /^\d+$/.test(header)) return Date.now() + Number(header) * 1000;
    const date = header ? Date.parse(header) : NaN;
    if (Number.isFinite(date)) return Math.max(Date.now(), date);
    const seconds = Number(body?.retryAfter);
    return Number.isFinite(seconds) && seconds > 0 ? Date.now() + seconds * 1000 : 0;
  }

  function consumeSharedToken() {
    const raw = window.location.hash.slice(1);
    if (!raw) return null;
    let token = raw;
    try {
      token = decodeURIComponent(raw);
    } catch {
      token = "";
    }
    window.history.replaceState(null, document.title, `${window.location.pathname}${window.location.search}`);
    return SHARE_TOKEN.test(token) ? token : null;
  }

  function sharedFramePath(value) {
    if (typeof value !== "string" || !value) return null;
    try {
      const target = new URL(value, window.location.origin);
      if (target.origin !== window.location.origin) return null;
      if (target.pathname === "/api/v1/instant-proof/shared/frame") {
        target.pathname = "/api/instant-proof/shared/frame";
      }
      return target.pathname === "/api/instant-proof/shared/frame" ? `${target.pathname}${target.search}` : null;
    } catch {
      return null;
    }
  }

  function shareHref(token, suppliedUrl) {
    if (typeof suppliedUrl === "string" && suppliedUrl) {
      try {
        const target = new URL(suppliedUrl, window.location.origin);
        const fragment = decodeURIComponent(target.hash.slice(1));
        if (target.origin === window.location.origin && target.pathname === "/verify" && SHARE_TOKEN.test(fragment)) {
          return target.toString();
        }
      } catch {
        return null;
      }
      return null;
    }
    return token ? `${window.location.origin}/verify#${encodeURIComponent(token)}` : null;
  }

  function frameStepFrom(body) {
    const nested = body?.result && typeof body.result === "object" ? body.result : null;
    for (const value of [
      body?.latest_frame_step,
      body?.frame_step,
      nested?.latest_frame_step,
      nested?.frame_step,
    ]) {
      if (Number.isInteger(value) && value >= 0 && value <= 1000) return value;
    }
    // Cartographer reports `steps_used` as a count while screenshot paths use
    // zero-based step indices. A final assertion or done step may have no frame.
    for (const value of [body?.steps_used, nested?.steps_used]) {
      if (Number.isInteger(value) && value > 0 && value <= 1001) return value - 1;
    }
    return null;
  }

  // The prefilled claim must be true of the page it is checked against. The tagline is true on molar.it only; on any other
  // address it was a claim about the wrong page (FLOW-customer-06), so the default follows the URL until the visitor edits it.
  const TAGLINE_CLAIM = 'The page has a heading called "Your users shouldn’t be your QA team."';
  const GENERIC_CLAIM = "The page loads and shows a heading";
  function defaultClaimFor(address) {
    try {
      const host = new URL(address.trim()).hostname.toLowerCase();
      return host === "molar.it" || host.endsWith(".molar.it") ? TAGLINE_CLAIM : GENERIC_CLAIM;
    } catch {
      return GENERIC_CLAIM;
    }
  }

  function InstantProofInstrument({ onSharedChange }) {
    const [sharedToken, setSharedToken] = useState(consumeSharedToken);
    const [url, setUrl] = useState("https://molar.it/");
    const [claim, setClaim] = useState(TAGLINE_CLAIM);
    const [claimEdited, setClaimEdited] = useState(false);
    const [retryAt, setRetryAt] = useState(readCooldown);
    const [now, setNow] = useState(Date.now);
    const [state, setState] = useState(() => retryAt > Date.now() ? "limited" : "idle");
    const [error, setError] = useState("");
    const [proof, setProof] = useState(null);
    const [result, setResult] = useState(null);
    const [frameUrl, setFrameUrl] = useState(null);
    const [retention, setRetention] = useState("idle");
    const [retainedOrgId, setRetainedOrgId] = useState(null);
    const [shareState, setShareState] = useState("idle");
    const [sharedState, setSharedState] = useState(sharedToken ? "loading" : "idle");
    const [sharedProof, setSharedProof] = useState(null);
    const [sharedFrameUrl, setSharedFrameUrl] = useState(null);
    const [sharedError, setSharedError] = useState("");
    const frameObjectUrl = useRef(null);
    const pollAbortRef = useRef(null);
    const startAbortRef = useRef(null);
    const latestFrameStepRef = useRef(-1);
    const nextFrameStepRef = useRef(0);
    const [terminal, setTerminal] = useState(false);

    useEffect(() => onSharedChange(Boolean(sharedToken)), [sharedToken, onSharedChange]);

    useEffect(() => {
      if (state !== "limited" || !retryAt) return;
      const tick = () => {
        const current = Date.now();
        setNow(current);
        if (current >= retryAt) {
          setRetryAt(0);
          setState("idle");
          setError("");
          try { sessionStorage.removeItem(COOLDOWN_KEY); } catch { /* Storage may be disabled. */ }
        }
      };
      tick();
      const timer = setInterval(tick, 1000);
      return () => clearInterval(timer);
    }, [state, retryAt]);

    useEffect(() => {
      const openSharedLink = () => setSharedToken(consumeSharedToken());
      window.addEventListener("hashchange", openSharedLink);
      return () => window.removeEventListener("hashchange", openSharedLink);
    }, []);

    useEffect(() => () => {
      if (pollAbortRef.current) pollAbortRef.current.abort();
      if (startAbortRef.current) startAbortRef.current.abort();
      if (frameObjectUrl.current) URL.revokeObjectURL(frameObjectUrl.current);
    }, []);

    useEffect(() => {
      if (!sharedToken) return;
      setSharedState("loading");
      setSharedProof(null);
      setSharedFrameUrl(null);
      setSharedError("");
      const controller = new AbortController();
      const authorization = { Authorization: `Bearer ${sharedToken}` };
      let objectUrl = null;
      const loadShared = async () => {
        try {
          const { response, body } = await fetchBounded("/api/instant-proof/shared", {
            headers: authorization,
            credentials: "include",
            cache: "no-store",
          }, controller.signal, 10000, async (candidate) => ({
            response: candidate,
            body: candidate.ok ? await readJson(candidate) : null,
          }));
          if (!response.ok) {
            setSharedError(response.status === 401 || response.status === 404
              ? "This shared result has expired or is no longer available."
              : "The shared result could not be loaded. Try again later.");
            setSharedState("failed");
            return;
          }
          if (controller.signal.aborted) return;
          setSharedProof(body);
          const framePath = sharedFramePath(body.links?.frame);
          if (framePath) {
            const { response: frame, blob } = await fetchBounded(framePath, {
              headers: authorization,
              credentials: "include",
              cache: "no-store",
            }, controller.signal, 5000, async (candidate) => ({
              response: candidate,
              blob: candidate.ok ? await candidate.blob() : null,
            }));
            if (frame.ok) {
              if (controller.signal.aborted) return;
              objectUrl = URL.createObjectURL(blob);
              frameObjectUrl.current = objectUrl;
              setSharedFrameUrl(objectUrl);
            } else if (frame.status === 401 || frame.status === 404) {
              setSharedError("The result is available, but its screenshot is unavailable.");
            }
          }
          if (!controller.signal.aborted) setSharedState("ready");
        } catch {
          if (!controller.signal.aborted) {
            setSharedError("The shared result could not be loaded. Try again later.");
            setSharedState("failed");
          }
        }
      };
      void loadShared();
      return () => {
        controller.abort();
        if (objectUrl) URL.revokeObjectURL(objectUrl);
      };
    }, [sharedToken]);

    const retainProof = useCallback(async (target) => {
      setRetention("saving");
      try {
        const response = await fetch(`/api/instant-proof/${target.proof_id}/claim`, {
          method: "POST",
          headers: { Authorization: `Bearer ${target.proof_token}` },
          credentials: "include",
          cache: "no-store",
        });
        if (response.status === 401) {
          window.location.assign(`${window.MolarAnalytics?.appUrl ? window.MolarAnalytics.appUrl(`${APP_URL}/proof-claim`) : `${APP_URL}/proof-claim`}#${target.proof_id}.${target.proof_token}`);
          return;
        }
        if (!response.ok) {
          setRetention("failed");
          return;
        }
        const body = await readJson(response);
        setRetainedOrgId(body.org_id || null);
        setRetention("saved");
      } catch {
        setRetention("failed");
      }
    }, []);

    useEffect(() => {
      if (!proof || state !== "running") return;
      const controller = new AbortController();
      pollAbortRef.current = controller;
      let timer;
      let transientFailures = 0;
      let pendingFrameStep = null;
      let pendingFrameDelay = 0;
      let pendingFrameRetryAt = 0;
      const deadline = Date.now() + POLL_WINDOW_MS;
      const authorization = { Authorization: `Bearer ${proof.proof_token}` };

      const stopWithError = (message) => {
        if (controller.signal.aborted) return;
        setError(message);
        setResult(null);
        setTerminal(false);
        setState("failed");
      };

      const schedule = (delay) => {
        const remaining = deadline - Date.now();
        if (remaining <= 0) {
          stopWithError("This check has not returned a result after four minutes. Try the check again.");
          return;
        }
        timer = setTimeout(loadLatest, Math.min(delay, remaining));
      };

      const loadFrame = async (step, maxWaitMs = 5000, force = false) => {
        if (!Number.isInteger(step) || step < 0 || step > 1000 || controller.signal.aborted) return;
        if (step === latestFrameStepRef.current) return 200;
        if (!force && step === pendingFrameStep && Date.now() < pendingFrameRetryAt) return 204;
        try {
          const { response: frame, blob } = await fetchBounded(`/api/instant-proof/${proof.proof_id}/frame?step=${step}`, {
            headers: authorization,
            credentials: "include",
            cache: "no-store",
          }, controller.signal, Math.min(maxWaitMs, Math.max(1000, deadline - Date.now())), async (candidate) => ({
            response: candidate,
            blob: candidate.ok && candidate.status !== 204 ? await candidate.blob() : null,
          }));
          if (frame.status === 204) {
            pendingFrameDelay = step === pendingFrameStep ? Math.min(10000, pendingFrameDelay * 2) : 3000;
            pendingFrameStep = step;
            pendingFrameRetryAt = Date.now() + pendingFrameDelay;
            return 204;
          }
          if (!frame.ok) return frame.status;
          if (controller.signal.aborted) return;
          pendingFrameStep = null;
          pendingFrameDelay = 0;
          const objectUrl = URL.createObjectURL(blob);
          if (frameObjectUrl.current) URL.revokeObjectURL(frameObjectUrl.current);
          frameObjectUrl.current = objectUrl;
          latestFrameStepRef.current = step;
          nextFrameStepRef.current = step + 1;
          setFrameUrl(objectUrl);
          return frame.status;
        } catch {
          /* The terminal verdict remains useful if the last frame is unavailable. */
        }
      };

      const loadLatest = async () => {
        if (controller.signal.aborted) return;
        if (Date.now() >= deadline) {
          stopWithError("This check has not returned a result after four minutes. Try the check again.");
          return;
        }
        try {
          const { response, body, parseError } = await fetchBounded(`/api/instant-proof/${proof.proof_id}`, {
            headers: authorization,
            credentials: "include",
            cache: "no-store",
          }, controller.signal, Math.min(10000, Math.max(1000, deadline - Date.now())), async (candidate) => {
            if (!candidate.ok) return { response: candidate };
            try {
              return { response: candidate, body: await readJson(candidate) };
            } catch {
              return { response: candidate, parseError: true };
            }
          });
          if (controller.signal.aborted) return;
          if (!response.ok) {
            if (response.status === 401 || response.status === 403) {
              stopWithError("Access to this check has ended. Run a new check to continue.");
              return;
            }
            if (response.status === 404 || response.status === 410) {
              stopWithError("This check has expired or is no longer available. Run a new check.");
              return;
            }
            if (TRANSIENT_STATUSES.has(response.status)) {
              transientFailures += 1;
              schedule(Math.min(5000, 1200 * 2 ** Math.min(transientFailures - 1, 2)));
              return;
            }
            stopWithError("The check status could not be loaded. Try a new check.");
            return;
          }
          if (parseError) {
            transientFailures += 1;
            schedule(Math.min(5000, 1200 * 2 ** Math.min(transientFailures - 1, 2)));
            return;
          }
          if (controller.signal.aborted) return;
          transientFailures = 0;
          if (body.status === "expired" || body.status === "missing") {
            stopWithError("This check has expired or is no longer available. Run a new check.");
            return;
          }
          if (body.status === "unauthorized") {
            stopWithError("Access to this check has ended. Run a new check to continue.");
            return;
          }
          const step = frameStepFrom(body);
          const isTerminal = TERMINAL_STATUSES.has(body.status);
          // The status contract exposes a count only after completion. While
          // running, read each captured step through the existing frame API.
          let frameStatus = await loadFrame(step === null ? nextFrameStepRef.current : step, 5000, isTerminal);
          // Instant Proof permits 20 steps. Find a captured earlier step when
          // the final assertion/done step has none; bound both requests and time.
          if (isTerminal && (frameStatus === 404 || frameStatus === 204) && step !== null) {
            const frameDeadline = Date.now() + 3000;
            for (let candidate = step - 1; candidate >= Math.max(0, step - 19); candidate -= 1) {
              if (controller.signal.aborted || Date.now() >= frameDeadline) break;
              frameStatus = await loadFrame(candidate, frameDeadline - Date.now(), true);
              if (frameStatus !== 404 && frameStatus !== 204) break;
            }
          }
          if (controller.signal.aborted) return;
          if (isTerminal) {
            setResult(body);
            setTerminal(true);
            setState(body.status === "completed" || (body.status === "claimed" && body.result?.pass === true) ? "completed" : "failed");
            return;
          }
        } catch {
          if (controller.signal.aborted) return;
          transientFailures += 1;
          schedule(Math.min(5000, 1200 * 2 ** Math.min(transientFailures - 1, 2)));
          return;
        }
        schedule(1400);
      };

      void loadLatest();
      return () => {
        controller.abort();
        if (timer) clearTimeout(timer);
        if (pollAbortRef.current === controller) pollAbortRef.current = null;
      };
    }, [proof, state]);

    async function start(event) {
      event.preventDefault();
      if (retryAt > Date.now()) return;
      if (pollAbortRef.current) pollAbortRef.current.abort();
      if (startAbortRef.current) startAbortRef.current.abort();
      const controller = new AbortController();
      startAbortRef.current = controller;
      setError("");
      setProof(null);
      setResult(null);
      setTerminal(false);
      latestFrameStepRef.current = -1;
      nextFrameStepRef.current = 0;
      if (frameObjectUrl.current) {
        URL.revokeObjectURL(frameObjectUrl.current);
        frameObjectUrl.current = null;
      }
      setFrameUrl(null);
      setRetention("idle");
      setRetainedOrgId(null);
      setShareState("idle");
      setState("starting");
      try {
        const { response, body } = await fetchBounded("/api/instant-proof", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          credentials: "include",
          body: JSON.stringify({ url: url.trim(), claim: claim.trim() }),
          cache: "no-store",
        }, controller.signal, 10000, async (candidate) => ({
          response: candidate,
          body: await readJson(candidate),
        }));
        if (controller.signal.aborted) return;
        if (!response.ok) {
          if (response.status === 429) {
            const until = retryDeadline(response, body);
            setRetryAt(until);
            setNow(Date.now());
            setState("limited");
            try {
              if (until > Date.now()) sessionStorage.setItem(COOLDOWN_KEY, String(until));
            } catch { /* The current page still honors the cooldown without storage. */ }
            return;
          }
          setState("failed");
          setError(customerStartError(body, response.status));
          return;
        }
        setProof(body);
        setState("running");
      } catch {
        if (controller.signal.aborted) return;
        setState("failed");
        setError("Browser checks are temporarily unavailable. Try again in a moment.");
      } finally {
        if (startAbortRef.current === controller) startAbortRef.current = null;
      }
    }

    async function shareProof() {
      if (!proof) return;
      setShareState("sharing");
      try {
        const frameStep = Number.isInteger(latestFrameStepRef.current) && latestFrameStepRef.current > 0
          ? latestFrameStepRef.current
          : 0;
        const response = await fetch(`/api/instant-proof/${proof.proof_id}/share`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${proof.proof_token}`,
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ frame_step: frameStep }),
          cache: "no-store",
        });
        if (!response.ok) {
          setShareState("failed");
          return;
        }
        const body = await readJson(response);
        const token = typeof body.share_token === "string" && SHARE_TOKEN.test(body.share_token)
          ? body.share_token
          : null;
        const suppliedUrl = typeof body.share_url === "string" ? body.share_url : null;
        const href = shareHref(token, suppliedUrl);
        if (!href) {
          setShareState("failed");
          return;
        }
        if (navigator.share) {
          try {
            await navigator.share({ title: "Molar browser check", url: href });
          } catch (cause) {
            if (cause?.name === "AbortError") {
              setShareState("idle");
              return;
            }
            throw cause;
          }
        } else if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(href);
        } else {
          setShareState("failed");
          return;
        }
        setShareState("shared");
      } catch {
        setShareState("failed");
      }
    }

    if (sharedToken) {
      const sharedVerdict =
        sharedState === "loading"
          ? "Loading shared result"
          : typeof sharedProof?.result?.ending_headline === "string" && sharedProof.result.ending_headline
            ? sharedProof.result.ending_headline
            : sharedProof?.result?.pass === true
              ? "Found"
              : sharedProof?.result?.pass === false
                ? "Not found"
                : sharedProof?.status === "completed" || sharedProof?.status === "failed"
                  ? "Couldn't check"
                  : "No result";
      return React.createElement(
        "section",
        { className: "instrument shared-proof", id: "instant-proof", "data-state": sharedState, "aria-labelledby": "instant-proof-title" },
        React.createElement(
          "div",
          { className: "instrument-head" },
          React.createElement(
            "h2",
            {
              id: "instant-proof-title",
              style: { margin: 0, font: "inherit", fontWeight: "inherit", fontSize: "inherit", letterSpacing: "inherit" },
            },
            "Browser check · ",
            React.createElement("b", null, "Shared result"),
          ),
          React.createElement("code", null, "READ-ONLY RESULT"),
        ),
        React.createElement(
          "div",
          { className: "stage", "aria-live": "polite" },
          React.createElement(
            "div",
            { className: "browser" },
            React.createElement(
              "div",
              { className: "browser-bar" },
              React.createElement("code", null, sharedProof?.target_url || "Shared browser check"),
              React.createElement("b", null, sharedState === "loading" ? "LOADING" : sharedState.toUpperCase()),
            ),
            React.createElement(
              "div",
              { className: "frame" },
              sharedFrameUrl
                ? React.createElement("img", { alt: "Screenshot from the shared browser check", src: sharedFrameUrl })
                : React.createElement(
                    "div",
                    null,
                    React.createElement("span", null, sharedState === "loading" ? "Loading screenshot" : "No screenshot available"),
                    React.createElement("strong", null, sharedState === "failed" ? "Shared result unavailable" : sharedVerdict),
                    React.createElement("small", null, sharedError || "This view shows the result and captured page from one browser check."),
                  ),
            ),
          ),
        ),
        React.createElement(
          "aside",
          { className: "evidence", "aria-label": "Shared check result" },
          React.createElement(
            "header",
            null,
            React.createElement("span", null, "Shared result"),
            React.createElement("code", null, sharedProof?.proof_id ? sharedProof.proof_id.slice(0, 8) : "—"),
          ),
          sharedState === "failed"
            ? React.createElement("p", { className: "error", role: "alert" }, sharedError)
            : React.createElement(
                "div",
                { className: "verdict", "data-pass": sharedProof?.result?.pass === true || undefined },
                React.createElement("span", null, sharedState === "loading" ? "Loading" : "Result"),
                React.createElement("strong", null, sharedVerdict),
                React.createElement("p", null, sharedProof?.claim || "The original check description is unavailable."),
                sharedProof?.result?.rationale
                  ? React.createElement("small", null, sharedProof.result.rationale)
                  : null,
                sharedProof?.expires_at
                  ? React.createElement("code", null, `Available until ${new Date(sharedProof.expires_at).toLocaleString()}`)
                  : null,
                sharedError ? React.createElement("p", { className: "error", role: "alert" }, sharedError) : null,
              ),
        ),
      );
    }

    const limited = state === "limited";
    const remaining = Math.max(0, Math.ceil((retryAt - now) / 1000));
    const countdown = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}`;
    const activePhase = state === "idle" ? 0 : state === "starting" ? 1 : state === "running" ? 2 : 3;
    // One ending, one label: the headline the service sends with the result (Found, Not found, Couldn't check).
    // The header chip, the result and the screenshot panel all read it, never the run's status.
    const verdict =
      terminal && typeof result?.result?.ending_headline === "string" && result.result.ending_headline
        ? result.result.ending_headline
        : terminal && result?.result?.pass === true
          ? "Found"
          : terminal && result?.result?.pass === false
            ? "Not found"
            : "Couldn't check";
    const explanation = typeof result?.result?.rationale === "string" && result.result.rationale.trim()
      ? result.result.rationale
      : result?.result?.pass === true
        ? "The check verified the requested outcome."
        : result?.result?.pass === false
          ? "The check did not verify the requested outcome. Review the trace, then try again."
          : "The check ended without a verified result. Try again; if it keeps happening, share the trace ID with support.";

    return React.createElement(
      "section",
      { className: "instrument", id: "instant-proof", "data-state": state, "aria-labelledby": "instant-proof-title" },
      React.createElement(
        "div",
        { className: "instrument-head" },
        React.createElement("div", null, "Browser check · ", React.createElement("b", null, state === "idle" ? "Ready" : limited ? "Check limit reached" : terminal && (state === "completed" || state === "failed") ? verdict : state)),
        React.createElement("code", null, limited ? "PUBLIC PAGES" : "PUBLIC PAGES · UP TO 4 MIN"),
      ),
      React.createElement(
        "form",
        { className: "panel", action: "/verify", method: "post", onSubmit: start },
        React.createElement("h2", { id: "instant-proof-title" }, "Watch Molar check it."),
        React.createElement(
          "label",
          { className: "field" },
          React.createElement("span", null, "Public URL"),
          React.createElement("input", {
            required: true,
            type: "url",
            value: url,
            onChange: (e) => {
              setUrl(e.target.value);
              // Kept in this tab only, so "Get started" can carry the address to the first screen (marketing/site.js).
              try { const site = window.molarCarriedSite && window.molarCarriedSite(e.target.value); if (site) sessionStorage.setItem("molar-site", site); else sessionStorage.removeItem("molar-site"); } catch { /* storage blocked: nothing carried */ }
              if (!claimEdited) setClaim(defaultClaimFor(e.target.value));
            },
          }),
        ),
        React.createElement(
          "label",
          { className: "field" },
          React.createElement("span", null, "What should be on the page?"),
          React.createElement("textarea", {
            required: true,
            rows: 3,
            maxLength: 1000,
            value: claim,
            onChange: (e) => {
              setClaimEdited(true);
              setClaim(e.target.value);
            },
          }),
        ),
        React.createElement(
          "button",
          {
            className: "primary",
            type: "submit",
            disabled: state === "starting" || state === "running" || (limited && remaining > 0),
          },
          limited
            ? remaining > 0 ? `Try again in ${countdown}` : "Try again"
            : state === "failed"
            ? "Try again"
            : state === "starting"
              ? "Starting browser…"
              : state === "running"
                ? "Browser running"
                : state === "completed"
                  ? "Run another check"
                  : "Run check",
        ),
        React.createElement("p", { className: "policy" }, "Checks public pages without signing in or changing data.", proof ? " Save it to your account to keep it after this link expires." : ""),
        limited
          ? React.createElement("p", { className: "limit-notice", role: "alert" }, "Public checks are temporarily limited. No browser session has started.")
          : error ? React.createElement("p", { className: "error", role: "alert" }, error) : null,
      ),
      limited ? React.createElement(
        "div",
        { className: "stage limit-stage" },
        React.createElement("span", { className: "limit-label" }, "Public check limit"),
        React.createElement("h3", null, "Your check hasn’t started."),
        React.createElement("p", null, "Please wait before starting another check. You can explore the interactive example in the meantime."),
        React.createElement("a", { className: "text-link", href: "/#interactive-demo" }, "Explore the interactive example"),
      ) : React.createElement(
        "div",
        { className: "stage", "aria-live": "polite" },
        React.createElement(
          "div",
          { className: "phases", "aria-label": "Check progress" },
          PHASES.map((phase, index) =>
            React.createElement("span", { key: phase, "data-active": index <= activePhase || undefined }, phase),
          ),
        ),
        React.createElement(
          "div",
          { className: "browser" },
          React.createElement(
            "div",
            { className: "browser-bar" },
            React.createElement("code", null, state === "idle" ? "Add a public URL" : url),
            React.createElement("b", null, state === "running" ? "LIVE" : terminal && (state === "completed" || state === "failed") ? verdict.toUpperCase() : state.toUpperCase()),
          ),
          React.createElement(
            "div",
            { className: "frame" },
            frameUrl
              ? React.createElement("img", { alt: "Latest screenshot from the browser check", src: frameUrl })
              : React.createElement(
                  "div",
                  null,
                  React.createElement("span", null, state === "idle" ? "Browser preview" : state === "starting" ? "Starting browser" : state === "running" ? "Waiting for a screenshot" : "Preview unavailable"),
                  React.createElement(
                    "strong",
                    null,
                    state === "idle"
                      ? "Your website appears here."
                      : state === "starting"
                        ? "Starting the browser."
                        : state === "running"
                          ? "The check is running."
                          : verdict,
                  ),
                  React.createElement(
                    "small",
                    null,
                    state === "starting"
                      ? "Your check is starting. Wait for the browser to connect."
                      : state === "running"
                        ? "Screenshots appear here as the browser captures them."
                        : state === "idle"
                          ? "Enter a public URL and describe what should appear."
                          : terminal ? "You can still review and save the result." : "Run the check again to get a result.",
                  ),
                ),
          ),
        ),
      ),
      React.createElement(
        "aside",
        { className: "evidence", "aria-label": "Browser check result" },
        React.createElement(
          "header",
          null,
          React.createElement("span", null, "Check details"),
          React.createElement("code", null, proof ? proof.proof_id.slice(0, 8) : "—"),
        ),
        limited ? React.createElement(
          "div", { className: "limit-details" },
          React.createElement("b", null, "No result to review yet"),
          React.createElement("p", null, "This limit applies to the public checker. Your page has not been tested."),
          React.createElement("a", { className: "text-link", href: "/contact" }, "Talk to us about testing your app"),
        ) : state === "completed" || (state === "failed" && terminal)
          ? React.createElement(
              "div",
              { className: "verdict", "data-pass": result?.result?.pass === true || undefined },
              React.createElement("span", null, "Result"),
              React.createElement("strong", null, verdict),
              React.createElement(
                "p",
                null,
                explanation,
              ),
              result?.result?.pass === true
                ? React.createElement("small", null, "A passing check means these steps worked in this run, not that the site has no bugs.")
                : null,
              result?.result?.trace_id
                ? React.createElement("code", null, `trace / ${result.result.trace_id}`)
                : null,
              React.createElement(
                "div",
                { className: "actions" },
                retention === "saved"
                  ? React.createElement(
                      "a",
                      { className: "retain", href: `${APP_URL}/?org=${encodeURIComponent(retainedOrgId || "")}` },
                      "Open workspace",
                    )
                  : React.createElement(
                      "button",
                      {
                        className: "retain",
                        type: "button",
                        disabled: retention === "saving",
                        onClick: () => proof && void retainProof(proof),
                      },
                      retention === "saving"
                        ? "Opening sign-up…"
                        : retention === "failed"
                          ? "Try saving again"
                          : result?.result?.pass === true
                            ? "Save this check to my account"
                            : "Save this result to my account",
                    ),
                retention === "saved"
                  ? null
                  : React.createElement(
                      "small",
                      { className: "save-note" },
                      result?.result?.pass === true
                        ? "Free. Sign in with Google, GitHub or an email link. Molar keeps this run and its screenshots, and saves the check as a test you can run again."
                        : "Free. Sign in with Google, GitHub or an email link. Molar keeps this run and its screenshots.",
                    ),
                React.createElement(
                  "button",
                  { type: "button", onClick: () => void shareProof(), disabled: shareState === "sharing" },
                  shareState === "sharing"
                    ? "Creating link…"
                    : shareState === "shared"
                      ? "Link ready"
                      : shareState === "failed"
                        ? "Retry share"
                        : "Share result",
                ),
              ),
            )
          : React.createElement(
              "ol",
              null,
              React.createElement(
                "li",
                { "data-active": (state !== "idle" && proof) || undefined },
                React.createElement("span", null, "01"),
                React.createElement(
                  "div",
                  null,
                  React.createElement("b", null, "Public URL"),
                  React.createElement("small", null, proof ? "URL accepted" : "Not started"),
                ),
              ),
              React.createElement(
                "li",
                { "data-active": state === "running" || undefined },
                React.createElement("span", null, "02"),
                React.createElement(
                  "div",
                  null,
                  React.createElement("b", null, "Real browser"),
                  React.createElement("small", null, state === "running" ? "Session in progress" : proof ? "Session status unavailable" : "Not started"),
                ),
              ),
              React.createElement(
                "li",
                null,
                React.createElement("span", null, "03"),
                React.createElement(
                  "div",
                  null,
                  React.createElement("b", null, "Result"),
                  React.createElement("small", null, state === "failed" ? "No result received" : "Waiting for the browser check"),
                ),
              ),
            ),
        !limited && React.createElement(
          "footer",
          null,
          React.createElement("span", null, "Link expires"),
          React.createElement(
            "code",
            null,
            proof
              ? new Date(proof.expires_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
              : "15 min after start",
          ),
        ),
      ),
    );
  }

  function App() {
    const [shared, setShared] = useState(() => window.location.hash.startsWith("#molar_share_"));
    return React.createElement(
      "div",
      { className: "verify-shell" },
      React.createElement(
        "main",
        { id: "main", className: "verify-main" },
        React.createElement(
          "div",
          { className: "verify-hero" },
          React.createElement("h1", null, shared ? "A browser check, shared with you." : "See Molar check a public page."),
          React.createElement(
            "p",
            null,
            shared
              ? "See the captured page and result from one browser run. This is a read-only view of the original check."
              : "Give Molar a public URL and describe what should appear. It opens the page, checks your description, and returns the result and captured screenshot. No account needed.",
          ),
        ),
        React.createElement(InstantProofInstrument, { onSharedChange: setShared }),
      ),
    );
  }

  const root = ReactDOM.createRoot(document.getElementById("root"));
  root.render(React.createElement(App));
})();
