// Read-only Firestore snapshot exporter for XIV ToDo v1 -> v2 migration dry runs.
// Uses Application Default Credentials (`gcloud auth application-default login`) and
// streams `users/*` documents to local NDJSON without writing anything to Firestore.
package main

import (
	"bufio"
	"context"
	"encoding/json"
	"flag"
	"fmt"
	"log"
	"os"

	"cloud.google.com/go/firestore"
	"google.golang.org/api/iterator"
)

type exportRecord struct {
	ID   string                 `json:"id"`
	Data map[string]interface{} `json:"data"`
}

func main() {
	projectID := flag.String("project", "xiv-todo", "GCP project ID hosting v1 Firestore")
	outPath := flag.String("out", "/tmp/xivtodo-users.ndjson", "Output NDJSON file path")
	limit := flag.Int("limit", 0, "Optional max number of user documents to export (0 = all)")
	flag.Parse()

	ctx := context.Background()
	client, err := firestore.NewClient(ctx, *projectID)
	if err != nil {
		log.Fatalf("failed to create Firestore client: %v", err)
	}
	defer client.Close()

	f, err := os.Create(*outPath)
	if err != nil {
		log.Fatalf("failed to create output file %s: %v", *outPath, err)
	}
	defer f.Close()

	writer := bufio.NewWriterSize(f, 1024*1024)
	defer writer.Flush()

	iter := client.Collection("users").Documents(ctx)
	defer iter.Stop()

	count := 0
	for {
		doc, err := iter.Next()
		if err == iterator.Done {
			break
		}
		if err != nil {
			log.Fatalf("error iterating users collection after %d docs: %v", count, err)
		}

		rec := exportRecord{
			ID:   doc.Ref.ID,
			Data: doc.Data(),
		}
		line, err := json.Marshal(rec)
		if err != nil {
			log.Printf("skipping doc %s due to marshal error: %v", doc.Ref.ID, err)
			continue
		}
		if _, err := writer.Write(line); err != nil {
			log.Fatalf("write error: %v", err)
		}
		if err := writer.WriteByte('\n'); err != nil {
			log.Fatalf("write newline error: %v", err)
		}

		count++
		if count%1000 == 0 {
			log.Printf("exported %d user documents...", count)
		}
		if *limit > 0 && count >= *limit {
			break
		}
	}

	if err := writer.Flush(); err != nil {
		log.Fatalf("flush error: %v", err)
	}
	fmt.Printf("Exported %d user documents to %s\n", count, *outPath)
}
