package utils

import (
	"context"
	"net/http"
	"net/http/httptest"
	"testing"
)

func restoreLodestoneFunction(t *testing.T) {
	t.Helper()
	prevURL := lodestoneFunctionURL
	prevClient := lodestoneFunctionClient
	t.Cleanup(func() {
		lodestoneFunctionURL = prevURL
		lodestoneFunctionClient = prevClient
	})
}

func TestInitLodestoneFunctionInvalidURL(t *testing.T) {
	restoreLodestoneFunction(t)
	tests := []struct {
		name string
		url  string
	}{
		{name: "missing scheme", url: "localhost:8383"},
		{name: "missing host", url: "http://"},
		{name: "unsupported scheme", url: "ftp://localhost:8383"},
		{name: "malformed url", url: "://bad"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			t.Setenv("LODESTONE_FUNCTION_URL", tt.url)
			if err := InitLodestoneFunction(context.Background()); err == nil {
				t.Errorf("InitLodestoneFunction(%q) = nil, want error", tt.url)
			}
		})
	}
}

func TestGetLodestoneProfileUninitialized(t *testing.T) {
	restoreLodestoneFunction(t)
	lodestoneFunctionURL = ""
	lodestoneFunctionClient = nil

	rec := httptest.NewRecorder()
	if _, err := GetLodestoneProfile(rec, "123", true); err == nil {
		t.Fatal("GetLodestoneProfile error = nil, want error")
	}
	if rec.Code != http.StatusInternalServerError {
		t.Errorf("response status = %d, want %d", rec.Code, http.StatusInternalServerError)
	}
}

func TestGetLodestoneProfileFromLocalFunction(t *testing.T) {
	restoreLodestoneFunction(t)
	tests := []struct {
		name       string
		status     int
		body       string
		wantStatus int
		wantErr    bool
	}{
		{name: "ok", status: http.StatusOK, body: `{"Character":{"ID":123,"Name":"Test Character"}}`, wantStatus: http.StatusOK},
		{name: "not found", status: http.StatusNotFound, wantStatus: http.StatusNotFound, wantErr: true},
		{name: "throttled", status: http.StatusServiceUnavailable, wantStatus: http.StatusServiceUnavailable, wantErr: true},
		{name: "forbidden", status: http.StatusForbidden, wantStatus: http.StatusBadGateway, wantErr: true},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			var gotQuery string
			function := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
				gotQuery = r.URL.RawQuery
				if auth := r.Header.Get("Authorization"); auth != "" {
					t.Errorf("local function got Authorization %q, want none", auth)
				}
				w.WriteHeader(tt.status)
				_, _ = w.Write([]byte(tt.body))
			}))
			defer function.Close()

			t.Setenv("LODESTONE_FUNCTION_URL", function.URL)
			if err := InitLodestoneFunction(context.Background()); err != nil {
				t.Fatalf("InitLodestoneFunction: %v", err)
			}

			rec := httptest.NewRecorder()
			profile, err := GetLodestoneProfile(rec, "123", true)
			if (err != nil) != tt.wantErr {
				t.Fatalf("GetLodestoneProfile error = %v, wantErr %v", err, tt.wantErr)
			}
			if gotQuery != "basic=true&id=123" {
				t.Errorf("function got query %q, want %q", gotQuery, "basic=true&id=123")
			}
			if tt.wantErr {
				if rec.Code != tt.wantStatus {
					t.Errorf("response status = %d, want %d", rec.Code, tt.wantStatus)
				}
				return
			}
			if profile.Character == nil || profile.Character.Name != "Test Character" {
				t.Errorf("profile character = %+v, want Test Character", profile.Character)
			}
		})
	}
}
