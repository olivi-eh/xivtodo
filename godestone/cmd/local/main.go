// Command local serves the lodestone-character function for backend development, so a local backend can scrape
// characters without credentials for the deployed function. Point the backend at it with LODESTONE_FUNCTION_URL.
package main

import (
	"flag"
	"log"
	"net/http"
	"time"

	lodestone "github.com/olivi-eh/xivtodo/functions"
)

func main() {
	addr := flag.String("addr", "localhost:8383", "address to listen on")
	flag.Parse()

	server := &http.Server{
		Addr:              *addr,
		Handler:           http.HandlerFunc(lodestone.LodestoneCharacter),
		ReadHeaderTimeout: 10 * time.Second,
		WriteTimeout:      120 * time.Second, // must exceed the function's retry budget in character.go
	}
	log.Println("serving the Lodestone function on", "http://"+*addr)
	log.Fatal(server.ListenAndServe())
}
