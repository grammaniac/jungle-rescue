package main

import (
	"encoding/json"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestLocal(t *testing.T) {
	d := &desk{host: "127.0.0.1:43879", dir: t.TempDir()}
	url := "http://" + d.host
	req := func(method, path, data, origin string) *httptest.ResponseRecorder {
		r := httptest.NewRequest(method, url+path, strings.NewReader(data))
		r.Header.Set("Content-Type", "application/json")
		r.Header.Set("Origin", origin)
		w := httptest.NewRecorder()
		d.handler().ServeHTTP(w, r)
		return w
	}
	sample := func(stage int) string {
		b, _ := json.Marshal(map[string]any{"format": "jungle-7", "current": stage, "unlocked": 2, "complete": false, "s": [30]int{}, "f": [30]int{}, "t": [30]int{}})
		return string(b)
	}
	if req("POST", "/profile", sample(3), "https://example.org").Code != 403 || req("POST", "/profile", "{}", url).Code != 400 {
		t.Fatal("invalid save accepted")
	}
	for _, stage := range []int{11, 12} {
		if req("POST", "/profile", sample(stage), url).Code != 204 {
			t.Fatal("save")
		}
	}
	var saved []string
	json.Unmarshal(req("GET", "/profile", "", "").Body.Bytes(), &saved)
	if saved[0] != sample(12) || saved[1] != sample(11) {
		t.Fatal("backup")
	}
	os.WriteFile(filepath.Join(d.dir, "save.json"), []byte("{"), 0600)
	json.Unmarshal(req("GET", "/profile", "", "").Body.Bytes(), &saved)
	if saved[0] != "" || saved[1] != sample(11) {
		t.Fatal("bad primary")
	}
	for _, p := range []string{"/", "/game.js", "/camp.js", "/assets/jungle-4k.webp", "/assets/amazon.mp3"} {
		if req("GET", p, "", "").Code != 200 {
			t.Fatal(p)
		}
	}
}
