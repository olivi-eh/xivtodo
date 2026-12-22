package store

import (
	"cloud.google.com/go/firestore"
	"context"
	"log"
)

const gcpProjectID = "xiv-todo"

var (
	Ctx    context.Context
	Client *firestore.Client
)

// Init initializes the Firestore client. Called from main so importing store in tests does not require GCP credentials.
func Init() {
	var err error
	Ctx = context.Background()

	Client, err = firestore.NewClient(Ctx, gcpProjectID)
	if err != nil {
		log.Fatalf("Failed to create Firestore client: %v", err)
	}

	log.Println("initialized Firestore client for project", gcpProjectID)
}
