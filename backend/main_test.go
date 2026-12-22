package main

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestAllowedOrigin(t *testing.T) {
	t.Setenv("DISCORD_REDIRECT_URI", "https://xivtodo.com/auth")
	if got := allowedOrigin(); got != "https://xivtodo.com" {
		t.Fatalf("allowedOrigin() = %q, want %q", got, "https://xivtodo.com")
	}

	t.Setenv("DISCORD_REDIRECT_URI", "http://localhost:8080/auth")
	if got := allowedOrigin(); got != "http://localhost:8080" {
		t.Fatalf("allowedOrigin() = %q, want %q", got, "http://localhost:8080")
	}
}

func TestWithHeaders(t *testing.T) {
	const origin = "https://xivtodo.com"
	called := false
	next := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		called = true
		w.WriteHeader(http.StatusOK)
	})
	handler := withHeaders(next, origin)

	t.Run("GET sets CORS and cache headers and calls handler", func(t *testing.T) {
		called = false
		req := httptest.NewRequest(http.MethodGet, "/version", nil)
		rec := httptest.NewRecorder()
		handler.ServeHTTP(rec, req)

		if !called {
			t.Fatal("expected inner handler to be called")
		}
		if rec.Code != http.StatusOK {
			t.Fatalf("status = %d, want %d", rec.Code, http.StatusOK)
		}
		if got := rec.Header().Get("Access-Control-Allow-Origin"); got != origin {
			t.Fatalf("Access-Control-Allow-Origin = %q, want %q", got, origin)
		}
		if got := rec.Header().Get("Content-Type"); got != "application/json" {
			t.Fatalf("Content-Type = %q, want application/json", got)
		}
	})

	t.Run("OPTIONS returns 204 without calling handler", func(t *testing.T) {
		called = false
		req := httptest.NewRequest(http.MethodOptions, "/users", nil)
		rec := httptest.NewRecorder()
		handler.ServeHTTP(rec, req)

		if called {
			t.Fatal("expected inner handler not to be called for OPTIONS")
		}
		if rec.Code != http.StatusNoContent {
			t.Fatalf("status = %d, want %d", rec.Code, http.StatusNoContent)
		}
		if got := rec.Header().Get("Access-Control-Allow-Methods"); got == "" {
			t.Fatal("expected Access-Control-Allow-Methods header on OPTIONS")
		}
		if got := rec.Header().Get("Access-Control-Allow-Headers"); got == "" {
			t.Fatal("expected Access-Control-Allow-Headers header on OPTIONS")
		}
	})
}
