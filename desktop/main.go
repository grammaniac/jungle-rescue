// The Windows build embeds the release files. No external services are needed.
package main

import (
	"bytes"
	"embed"
	"encoding/json"
	"fmt"
	"io"
	"io/fs"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"sync"
	"time"
)

//go:embed web
var assets embed.FS

type profile struct {
	Format            string
	Current, Unlocked int
	S, F              []int
	T                 []float64
}

func valid(raw []byte) bool {
	var p profile
	if json.Unmarshal(raw, &p) != nil || p.Format != "jungle-7" || p.Current < 0 || p.Unlocked < 0 || p.Unlocked > 5 || p.Current >= 5*(1+p.Unlocked) || len(p.S) != 30 || len(p.F) != 30 || len(p.T) != 30 {
		return false
	}
	for i, v := range p.S {
		if v < 0 || v > 3 || p.F[i] < 0 || p.F[i] > 1000000000 || p.T[i] < 0 || p.T[i] > 10000000 {
			return false
		}
	}
	var fields map[string]json.RawMessage
	json.Unmarshal(raw, &fields)
	return (string(fields["complete"]) == "true" || string(fields["complete"]) == "false") && fields["current"] != nil && fields["unlocked"] != nil
}
func replace(path string, raw []byte) error {
	f, err := os.CreateTemp(filepath.Dir(path), "pending-*")
	if err != nil {
		return err
	}
	name := f.Name()
	defer os.Remove(name)
	if _, err = f.Write(raw); err == nil {
		err = f.Sync()
	}
	if closeErr := f.Close(); err == nil {
		err = closeErr
	}
	if err != nil {
		return err
	}
	return os.Rename(name, path)
}

type desk struct {
	host, dir string
	mu        sync.Mutex
}

func (d *desk) profile(w http.ResponseWriter, r *http.Request) {
	d.mu.Lock()
	defer d.mu.Unlock()
	now, prev := filepath.Join(d.dir, "save.json"), filepath.Join(d.dir, "previous.json")
	data, _ := os.ReadFile(now)
	switch r.Method {
	case "GET":
		old, _ := os.ReadFile(prev)
		if !valid(data) {
			data = nil
		}
		if !valid(old) {
			old = nil
		}
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode([]string{string(data), string(old)})
	case "POST":
		if r.Header.Get("Origin") != "http://"+d.host || r.Header.Get("Content-Type") != "application/json" {
			http.Error(w, "origin", 403)
			return
		}
		b, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 16384))
		if err != nil || !valid(b) {
			http.Error(w, "profile", 400)
			return
		}
		if !bytes.Equal(data, b) {
			if valid(data) {
				if err = replace(prev, data); err != nil {
					http.Error(w, "backup", 500)
					return
				}
			}
			if err = replace(now, b); err != nil {
				http.Error(w, "save", 500)
				return
			}
		}
		w.WriteHeader(204)
	default:
		w.WriteHeader(405)
	}
}
func (d *desk) handler() http.Handler {
	root, _ := fs.Sub(assets, "web")
	files := http.FileServer(http.FS(root))
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Host != d.host {
			http.Error(w, "host", 403)
			return
		}
		w.Header().Set("X-Frame-Options", "DENY")
		w.Header().Set("Cache-Control", "no-store")
		if r.URL.Path == "/profile" {
			d.profile(w, r)
			return
		}
		files.ServeHTTP(w, r)
	})
}
func launch() error {
	dir, err := os.UserConfigDir()
	if err != nil {
		return err
	}
	dir = filepath.Join(dir, "JungleRescue")
	if err = os.MkdirAll(dir, 0700); err != nil {
		return err
	}
	ln, err := net.Listen("tcp4", "127.0.0.1:43879")
	if err != nil {
		return err
	}
	d := &desk{host: ln.Addr().String(), dir: dir}
	url := "http://" + d.host + "/"
	fmt.Println("Heart of the Jungle | Tom & Julia | V9.0.1\nKeep this window open while playing. Close it after the game.\n", url, "\nSaves:", dir)
	for _, root := range []string{os.Getenv("ProgramFiles(x86)"), os.Getenv("ProgramFiles"), os.Getenv("LOCALAPPDATA")} {
		if !filepath.IsAbs(root) {
			continue
		}
		for _, exe := range []string{"Microsoft/Edge/Application/msedge.exe", "Google/Chrome/Application/chrome.exe"} {
			path := filepath.Join(root, exe)
			if _, err = os.Stat(path); err == nil {
				if exec.Command(path, "--app="+url).Start() == nil {
					goto launched
				}
			}
		}
	}
launched:
	server := http.Server{Handler: d.handler(), ReadHeaderTimeout: 5 * time.Second, ReadTimeout: 10 * time.Second}
	return server.Serve(ln)
}
func main() {
	if err := launch(); err != nil {
		fmt.Println("Check whether the game is already running.", err)
		time.Sleep(8 * time.Second)
	}
}
