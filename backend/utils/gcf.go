package utils

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"log"
	"net/http"
	"net/url"
	"os"
	"server/models"
	"strconv"
	"time"

	"google.golang.org/api/idtoken"
)

// deployedLodestoneFunctionURL is the lodestone-character function, which only accepts callers allowed to invoke it
const deployedLodestoneFunctionURL = "https://asia-northeast1-xiv-todo.cloudfunctions.net/lodestone-character"

// lodestoneFunctionTimeout allows for full scrapes (character, achievements, minions, mounts), which can take close to
// a minute
const lodestoneFunctionTimeout = 120 * time.Second

var (
	lodestoneFunctionURL    string
	lodestoneFunctionClient *http.Client
)

// InitLodestoneFunction configures calls to the lodestone-character function. Requests to the deployed function carry
// a Google ID token for it, which needs service account credentials (the Cloud Run service account in production).
// Setting LODESTONE_FUNCTION_URL points the backend at a locally run function instead, which is called without one.
func InitLodestoneFunction(ctx context.Context) error {
	if localURL := os.Getenv("LODESTONE_FUNCTION_URL"); localURL != "" {
		parsed, err := url.Parse(localURL)
		if err != nil || (parsed.Scheme != "http" && parsed.Scheme != "https") || parsed.Host == "" {
			return fmt.Errorf("LODESTONE_FUNCTION_URL is not a valid HTTP(S) URL: %q", localURL)
		}
		lodestoneFunctionURL = localURL
		lodestoneFunctionClient = &http.Client{Timeout: lodestoneFunctionTimeout}
		log.Println("calling the Lodestone function at", localURL, "without authentication")
		return nil
	}

	client, err := idtoken.NewClient(ctx, deployedLodestoneFunctionURL)
	if err != nil {
		return fmt.Errorf("creating an ID token client for %s: %w", deployedLodestoneFunctionURL, err)
	}
	client.Timeout = lodestoneFunctionTimeout
	lodestoneFunctionURL = deployedLodestoneFunctionURL
	lodestoneFunctionClient = client
	return nil
}

func GetLodestoneProfile(w http.ResponseWriter, characterID string, basic bool) (*models.LodestoneProfile, error) {
	if lodestoneFunctionClient == nil {
		http.Error(w, http.StatusText(http.StatusInternalServerError), http.StatusInternalServerError)
		return nil, errors.New("the Lodestone function client is not initialized")
	}

	query := url.Values{
		"id":    {characterID},
		"basic": {strconv.FormatBool(basic)},
	}
	resp, err := lodestoneFunctionClient.Get(lodestoneFunctionURL + "?" + query.Encode())
	if err != nil {
		http.Error(w, http.StatusText(http.StatusBadGateway), http.StatusBadGateway)
		return nil, err
	}
	defer resp.Body.Close()

	if resp.StatusCode == http.StatusServiceUnavailable {
		http.Error(w, http.StatusText(http.StatusServiceUnavailable), http.StatusServiceUnavailable)
		return nil, errors.New(http.StatusText(http.StatusServiceUnavailable))
	} else if resp.StatusCode == http.StatusNotFound {
		http.Error(w, http.StatusText(http.StatusNotFound), http.StatusNotFound)
		return nil, errors.New(http.StatusText(http.StatusNotFound))
	} else if resp.StatusCode != http.StatusOK {
		http.Error(w, http.StatusText(http.StatusBadGateway), http.StatusBadGateway)
		return nil, errors.New("unexpected status from lodestone-character: " + resp.Status)
	}

	lodestoneProfile := &models.LodestoneProfile{}
	if err := json.NewDecoder(resp.Body).Decode(lodestoneProfile); err != nil {
		http.Error(w, http.StatusText(http.StatusBadGateway), http.StatusBadGateway)
		return nil, err
	}
	return lodestoneProfile, nil
}
