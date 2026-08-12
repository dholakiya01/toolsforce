'use client';
import { useState, useRef, useCallback, useEffect } from 'react';
import ResetButton from '@/components/tool/ResetButton';

// ── Language definitions ─────────────────────────────────────────────────────
const LANGUAGES = [
  { label: 'JavaScript', value: 'javascript' },
  { label: 'TypeScript', value: 'typescript' },
  { label: 'JSX / TSX', value: 'jsx' },
  { label: 'Python', value: 'python' },
  { label: 'HTML', value: 'html' },
  { label: 'CSS', value: 'css' },
  { label: 'JSON', value: 'json' },
  { label: 'SQL', value: 'sql' },
  { label: 'Bash', value: 'bash' },
  { label: 'Java', value: 'java' },
  { label: 'C / C++', value: 'c' },
  { label: 'Go', value: 'go' },
  { label: 'Rust', value: 'rust' },
  { label: 'PHP', value: 'php' },
  { label: 'Plain Text', value: 'text' },
];

// ── Themes ───────────────────────────────────────────────────────────────────
const THEMES = {
  'One Dark': {
    bg: '#282c34', text: '#abb2bf', lineNum: '#4b5263',
    keyword: '#c678dd', string: '#98c379', number: '#d19a66',
    comment: '#5c6370', fn: '#61afef', tag: '#e06c75',
    attr: '#d19a66', operator: '#56b6c2', type: '#e5c07b',
  },
  'GitHub Light': {
    bg: '#ffffff', text: '#24292e', lineNum: '#babbbd',
    keyword: '#d73a49', string: '#032f62', number: '#005cc5',
    comment: '#6a737d', fn: '#6f42c1', tag: '#22863a',
    attr: '#e36209', operator: '#d73a49', type: '#6f42c1',
  },
  'Dracula': {
    bg: '#282a36', text: '#f8f8f2', lineNum: '#6272a4',
    keyword: '#ff79c6', string: '#f1fa8c', number: '#bd93f9',
    comment: '#6272a4', fn: '#50fa7b', tag: '#ff79c6',
    attr: '#ffb86c', operator: '#ff79c6', type: '#8be9fd',
  },
  'Monokai': {
    bg: '#272822', text: '#f8f8f2', lineNum: '#75715e',
    keyword: '#f92672', string: '#e6db74', number: '#ae81ff',
    comment: '#75715e', fn: '#a6e22e', tag: '#f92672',
    attr: '#fd971f', operator: '#f92672', type: '#66d9ef',
  },
  'Night Owl': {
    bg: '#011627', text: '#d6deeb', lineNum: '#2d3f55',
    keyword: '#c792ea', string: '#ecc48d', number: '#f78c6c',
    comment: '#637777', fn: '#82aaff', tag: '#7fdbca',
    attr: '#addb67', operator: '#c792ea', type: '#ffcb8b',
  },
  'Solarized Dark': {
    bg: '#002b36', text: '#839496', lineNum: '#304d55',
    keyword: '#859900', string: '#2aa198', number: '#d33682',
    comment: '#586e75', fn: '#268bd2', tag: '#cb4b16',
    attr: '#b58900', operator: '#dc322f', type: '#6c71c4',
  },
  'Nord': {
    bg: '#2e3440', text: '#d8dee9', lineNum: '#4c566a',
    keyword: '#81a1c1', string: '#a3be8c', number: '#b48ead',
    comment: '#4c566a', fn: '#88c0d0', tag: '#bf616a',
    attr: '#d08770', operator: '#81a1c1', type: '#ebcb8b',
  },
  'Catppuccin': {
    bg: '#1e1e2e', text: '#cdd6f4', lineNum: '#45475a',
    keyword: '#cba6f7', string: '#a6e3a1', number: '#fab387',
    comment: '#6c7086', fn: '#89b4fa', tag: '#f38ba8',
    attr: '#fab387', operator: '#89dceb', type: '#f9e2af',
  },
};

// ── Background presets ───────────────────────────────────────────────────────
const BG_PRESETS = [
  { label: 'Indigo → Violet', value: 'linear-gradient(135deg, #3448FF 0%, #8B5CF6 100%)' },
  { label: 'Rose → Orange', value: 'linear-gradient(135deg, #f43f5e 0%, #fb923c 100%)' },
  { label: 'Teal → Blue', value: 'linear-gradient(135deg, #14b8a6 0%, #3b82f6 100%)' },
  { label: 'Slate', value: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)' },
  { label: 'Neutral', value: 'linear-gradient(135deg, #e5e7eb 0%, #d1d5db 100%)' },
  { label: 'Sunset', value: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)' },
  { label: 'Forest', value: 'linear-gradient(135deg, #065f46 0%, #1e3a5f 100%)' },
  { label: 'Pure Black', value: '#000000' },
  { label: 'Pure White', value: '#ffffff' },
];

const FONT_SIZES = ['12px', '13px', '14px', '15px', '16px'];
const PADDINGS = ['16px', '24px', '32px', '48px', '64px'];
const RADIUS = ['0px', '6px', '10px', '16px'];

// ── Per-language sample snippets ─────────────────────────────────────────────
const SAMPLES = {
  javascript: `import { useState, useEffect } from 'react';

export function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    fetch(url)
      .then(res => {
        if (!res.ok) throw new Error(res.statusText);
        return res.json();
      })
      .then(json => {
        if (!cancelled) {
          setData(json);
          setLoading(false);
        }
      })
      .catch(err => {
        if (!cancelled) {
          setError(err.message);
          setLoading(false);
        }
      });

    return () => { cancelled = true; };
  }, [url]);

  return { data, loading, error };
}`,

  typescript: `interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'user';
}

async function fetchUser(id: number): Promise<User> {
  const res = await fetch(\`/api/users/\${id}\`);
  if (!res.ok) {
    throw new Error(\`HTTP \${res.status}: \${res.statusText}\`);
  }
  return res.json() as Promise<User>;
}

export async function updateUserRole(
  id: number,
  role: User['role']
): Promise<void> {
  const user = await fetchUser(id);
  await fetch(\`/api/users/\${id}\`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...user, role }),
  });
}`,

  jsx: `import { useState } from 'react';

export default function Counter({ initialCount = 0 }) {
  const [count, setCount] = useState(initialCount);

  return (
    <div className="flex flex-col items-center gap-4 p-8">
      <h1 className="text-3xl font-bold text-gray-800">
        Count: {count}
      </h1>
      <div className="flex gap-2">
        <button
          onClick={() => setCount(c => c - 1)}
          className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
        >
          −
        </button>
        <button
          onClick={() => setCount(initialCount)}
          className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
        >
          Reset
        </button>
        <button
          onClick={() => setCount(c => c + 1)}
          className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
        >
          +
        </button>
      </div>
    </div>
  );
}`,

  python: `import asyncio
import httpx
from dataclasses import dataclass
from typing import Optional

@dataclass
class User:
    id: int
    name: str
    email: str
    active: bool = True

async def fetch_user(client: httpx.AsyncClient, user_id: int) -> Optional[User]:
    try:
        response = await client.get(f"/api/users/{user_id}")
        response.raise_for_status()
        data = response.json()
        return User(**data)
    except httpx.HTTPStatusError as e:
        print(f"Error fetching user {user_id}: {e}")
        return None

async def main():
    async with httpx.AsyncClient(base_url="https://api.example.com") as client:
        users = await asyncio.gather(
            *[fetch_user(client, i) for i in range(1, 6)]
        )
        active = [u for u in users if u and u.active]
        print(f"Found {len(active)} active users")

if __name__ == "__main__":
    asyncio.run(main())`,

  html: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>My App</title>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <header class="site-header">
      <nav aria-label="Main navigation">
        <a href="/" class="logo">MyApp</a>
        <ul class="nav-links">
          <li><a href="/about">About</a></li>
          <li><a href="/docs">Docs</a></li>
          <li><a href="/contact">Contact</a></li>
        </ul>
      </nav>
    </header>

    <main id="app">
      <h1>Welcome to MyApp</h1>
      <p>Build something amazing.</p>
    </main>

    <script src="app.js" defer></script>
  </body>
</html>`,

  css: `/* Design tokens */
:root {
  --color-primary: #3448ff;
  --color-surface: #ffffff;
  --color-text: #14181c;
  --radius-md: 8px;
  --shadow-lg: 0 20px 60px rgba(0, 0, 0, 0.12);
  --transition: 150ms ease;
}

/* Card component */
.card {
  background: var(--color-surface);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-lg);
  padding: 1.5rem;
  transition: transform var(--transition), box-shadow var(--transition);
}

.card:hover {
  transform: translateY(-2px);
  box-shadow: 0 28px 80px rgba(0, 0, 0, 0.18);
}

.card__title {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--color-text);
  margin: 0 0 0.5rem;
}

.card__body {
  font-size: 0.875rem;
  line-height: 1.6;
  color: color-mix(in srgb, var(--color-text) 60%, transparent);
}`,

  json: `{
  "name": "my-app",
  "version": "1.0.0",
  "description": "A modern web application",
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint . --ext .js,.jsx,.ts,.tsx"
  },
  "dependencies": {
    "next": "^14.0.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "devDependencies": {
    "typescript": "^5.0.0",
    "eslint": "^8.0.0",
    "tailwindcss": "^3.4.0"
  }
}`,

  sql: `SELECT
  u.id,
  u.name,
  u.email,
  COUNT(o.id)        AS total_orders,
  SUM(o.amount)      AS total_spent,
  MAX(o.created_at)  AS last_order_at
FROM users u
JOIN orders o
  ON u.id = o.user_id
LEFT JOIN order_items oi
  ON o.id = oi.order_id
WHERE u.active = 1
  AND o.created_at >= DATE_SUB(NOW(), INTERVAL 90 DAY)
GROUP BY u.id, u.name, u.email
HAVING total_orders > 2
ORDER BY total_spent DESC
LIMIT 50;`,

  bash: `#!/usr/bin/env bash
set -euo pipefail

APP_NAME="my-app"
DEPLOY_DIR="/var/www/$APP_NAME"
REPO_URL="https://github.com/user/$APP_NAME.git"

log() { echo "[$(date '+%H:%M:%S')] $*"; }

# Pull latest code
log "Pulling latest changes..."
if [ -d "$DEPLOY_DIR" ]; then
  git -C "$DEPLOY_DIR" pull --ff-only
else
  git clone "$REPO_URL" "$DEPLOY_DIR"
fi

cd "$DEPLOY_DIR"

# Install dependencies and build
log "Installing dependencies..."
npm ci --prefer-offline

log "Building application..."
npm run build

# Restart service
log "Restarting service..."
systemctl restart "$APP_NAME"

log "Deploy complete ✓"`,

  java: `import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

public class UserService {
    private final UserRepository repository;

    public UserService(UserRepository repository) {
        this.repository = repository;
    }

    public Optional<User> findById(Long id) {
        return repository.findById(id);
    }

    public List<User> findActiveUsers() {
        return repository.findAll()
            .stream()
            .filter(User::isActive)
            .sorted((a, b) -> a.getName().compareTo(b.getName()))
            .collect(Collectors.toList());
    }

    public User createUser(String name, String email) {
        if (repository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email already in use: " + email);
        }
        User user = new User(name, email);
        return repository.save(user);
    }
}`,

  c: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAX_NAME 64

typedef struct Node {
    int value;
    char name[MAX_NAME];
    struct Node* next;
} Node;

Node* create_node(int value, const char* name) {
    Node* node = malloc(sizeof(Node));
    if (!node) {
        fprintf(stderr, "Memory allocation failed\\n");
        exit(EXIT_FAILURE);
    }
    node->value = value;
    strncpy(node->name, name, MAX_NAME - 1);
    node->name[MAX_NAME - 1] = '\\0';
    node->next = NULL;
    return node;
}

void print_list(const Node* head) {
    for (const Node* cur = head; cur; cur = cur->next) {
        printf("[%d: %s] -> ", cur->value, cur->name);
    }
    printf("NULL\\n");
}`,

  go: `package main

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"time"
)

type Server struct {
	addr    string
	timeout time.Duration
}

func NewServer(addr string) *Server {
	return &Server{
		addr:    addr,
		timeout: 30 * time.Second,
	}
}

func (s *Server) routes() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("/health", s.handleHealth)
	mux.HandleFunc("/api/users", s.handleUsers)
	return mux
}

func (s *Server) handleHealth(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	fmt.Fprintln(w, \`{"status":"ok"}\`)
}

func (s *Server) Start(ctx context.Context) error {
	srv := &http.Server{Addr: s.addr, Handler: s.routes()}
	log.Printf("Listening on %s", s.addr)
	return srv.ListenAndServe()
}`,

  rust: `use std::collections::HashMap;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct User {
    pub id: u64,
    pub name: String,
    pub email: String,
    pub active: bool,
}

pub struct UserStore {
    users: HashMap<u64, User>,
    next_id: u64,
}

impl UserStore {
    pub fn new() -> Self {
        Self {
            users: HashMap::new(),
            next_id: 1,
        }
    }

    pub fn create(&mut self, name: String, email: String) -> &User {
        let id = self.next_id;
        self.next_id += 1;
        self.users.insert(id, User { id, name, email, active: true });
        self.users.get(&id).unwrap()
    }

    pub fn find_active(&self) -> Vec<&User> {
        self.users.values().filter(|u| u.active).collect()
    }
}`,

  php: `<?php

declare(strict_types=1);

namespace App\\Services;

use App\\Models\\User;
use App\\Repositories\\UserRepository;
use InvalidArgumentException;

class UserService
{
    public function __construct(
        private readonly UserRepository $repository
    ) {}

    public function findById(int $id): ?User
    {
        return $this->repository->find($id);
    }

    public function create(string $name, string $email): User
    {
        if ($this->repository->emailExists($email)) {
            throw new InvalidArgumentException("Email already in use: {$email}");
        }

        $user = new User();
        $user->name  = $name;
        $user->email = $email;
        $this->repository->save($user);

        return $user;
    }

    public function getActiveUsers(): array
    {
        return array_filter(
            $this->repository->findAll(),
            fn(User $u) => $u->isActive()
        );
    }
}`,

  text: `Paste your text here...`,
};

// Window title suggestions per language
const LANG_TITLES = {
  javascript: 'index.js',
  typescript: 'user.service.ts',
  jsx: 'Counter.jsx',
  python: 'main.py',
  html: 'index.html',
  css: 'styles.css',
  json: 'package.json',
  sql: 'query.sql',
  bash: 'deploy.sh',
  java: 'UserService.java',
  c: 'linked_list.c',
  go: 'server.go',
  rust: 'store.rs',
  php: 'UserService.php',
  text: '',
};

// ── Tokenizer ────────────────────────────────────────────────────────────────
function tokenize(code, lang, theme) {
  if (lang === 'text') return [{ type: 'text', val: code }];

  const T = theme;

  // shared patterns
  const singleLineComment =
    ['javascript', 'typescript', 'jsx', 'java', 'c', 'go', 'rust', 'php', 'css'].includes(lang)
      ? /(\/\/[^\n]*)/g : null;
  const hashComment =
    ['python', 'bash'].includes(lang) ? /(#[^\n]*)/g : null;
  const sqlComment = lang === 'sql' ? /(--[^\n]*)/g : null;
  const htmlComment = lang === 'html' ? /(<!--[\s\S]*?-->)/g : null;
  const blockComment =
    ['javascript', 'typescript', 'jsx', 'java', 'c', 'go', 'rust', 'php', 'css', 'sql'].includes(lang)
      ? /(\/\*[\s\S]*?\*\/)/g : null;

  // Build master regex per language
  let parts;
  const strDouble = /"(?:[^"\\]|\\.)*"/g;
  const strSingle = /'(?:[^'\\]|\\.)*'/g;
  const strBacktick = /`(?:[^`\\]|\\.)*`/g;
  const numRe = /\b\d+\.?\d*\b/g;

  // keywords per language
  const KW = {
    javascript: /\b(const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|this|class|extends|import|export|default|from|async|await|try|catch|finally|throw|typeof|instanceof|in|of|null|undefined|true|false|delete|void|yield|static|get|set|super|constructor)\b/g,
    typescript: /\b(const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|this|class|extends|import|export|default|from|async|await|try|catch|finally|throw|typeof|instanceof|in|of|null|undefined|true|false|delete|void|yield|static|get|set|super|constructor|type|interface|enum|implements|namespace|declare|readonly|abstract|as|keyof|infer|never|unknown|any|boolean|number|string|object)\b/g,
    jsx: /\b(const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|this|class|extends|import|export|default|from|async|await|try|catch|finally|throw|typeof|instanceof|in|of|null|undefined|true|false|delete|void|yield|static|get|set|super|constructor)\b/g,
    python: /\b(def|class|return|if|elif|else|for|while|in|not|and|or|is|None|True|False|import|from|as|pass|break|continue|try|except|finally|raise|with|yield|lambda|del|global|nonlocal|assert|async|await)\b/g,
    html: null,
    css: /\b(body|div|span|important|px|em|rem|vh|vw|%|auto|none|flex|grid|block|inline|absolute|relative|fixed|sticky|hidden|visible|inherit|initial|unset|var)\b/g,
    json: /\b(true|false|null)\b/g,
    sql: /\b(SELECT|FROM|WHERE|JOIN|LEFT|RIGHT|INNER|OUTER|FULL|ON|AND|OR|NOT|IN|IS|NULL|AS|DISTINCT|GROUP|ORDER|BY|HAVING|LIMIT|OFFSET|UNION|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|ALTER|DROP|INDEX|VIEW|WITH|CASE|WHEN|THEN|ELSE|END|COUNT|SUM|AVG|MIN|MAX|PRIMARY|KEY|FOREIGN|REFERENCES|DEFAULT|UNIQUE|CONSTRAINT|INDEX)\b/gi,
    bash: /\b(if|then|else|elif|fi|for|while|do|done|case|esac|in|function|return|exit|echo|export|source|local|readonly|declare|unset|shift|set|trap|eval|exec|cd|ls|mkdir|rm|cp|mv|cat|grep|sed|awk|find|chmod|chown|sudo|apt|npm|yarn|git)\b/g,
    java: /\b(public|private|protected|static|final|abstract|class|interface|extends|implements|new|this|super|return|if|else|for|while|do|switch|case|break|continue|try|catch|finally|throw|throws|import|package|void|int|long|double|float|boolean|char|byte|short|String|null|true|false)\b/g,
    c: /\b(int|float|double|char|void|long|short|unsigned|signed|const|static|extern|auto|register|volatile|struct|union|enum|typedef|return|if|else|for|while|do|switch|case|break|continue|goto|sizeof|NULL|true|false|include|define|ifdef|ifndef|endif)\b/g,
    go: /\b(func|var|const|type|struct|interface|map|chan|go|defer|return|if|else|for|range|switch|case|break|continue|fallthrough|goto|select|nil|true|false|import|package|make|new|len|cap|append|copy|delete|close|panic|recover|error|string|int|float64|bool|byte|rune)\b/g,
    rust: /\b(fn|let|mut|const|static|struct|enum|trait|impl|use|mod|pub|crate|super|self|return|if|else|for|while|loop|match|break|continue|move|ref|type|where|async|await|dyn|Box|Vec|String|Option|Result|Some|None|Ok|Err|true|false|i32|i64|u32|u64|f32|f64|bool|str|usize)\b/g,
    php: /\b(echo|print|function|return|if|else|elseif|for|foreach|while|do|switch|case|break|continue|class|extends|implements|new|this|null|true|false|array|string|int|float|bool|public|private|protected|static|abstract|final|interface|trait|namespace|use|require|include)\b/g,
  };

  // For HTML: tag-based tokenization
  if (lang === 'html') {
    const result = [];
    const htmlRe = /(<!--[\s\S]*?-->)|(<\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:\s+[^>]*)?)(\/?>)|(&[a-zA-Z#0-9]+;)|([^<&]+)/g;
    let m;
    while ((m = htmlRe.exec(code)) !== null) {
      if (m[1]) result.push({ type: 'comment', val: m[1] });
      else if (m[3]) {
        result.push({ type: 'operator', val: m[2] });
        result.push({ type: 'tag', val: m[3] });
        if (m[4]) {
          // parse attrs
          const attrRe = /(\s+)([a-zA-Z:@-]+)(=)?((?:"[^"]*"|'[^']*'|\S+))?/g;
          let am;
          while ((am = attrRe.exec(m[4])) !== null) {
            result.push({ type: 'text', val: am[1] });
            result.push({ type: 'attr', val: am[2] });
            if (am[3]) result.push({ type: 'operator', val: '=' });
            if (am[4]) result.push({ type: 'string', val: am[4] });
          }
        }
        result.push({ type: 'operator', val: m[5] });
      }
      else if (m[6]) result.push({ type: 'string', val: m[6] });
      else result.push({ type: 'text', val: m[7] });
    }
    return result;
  }

  // For CSS: selector + property
  if (lang === 'css') {
    const result = [];
    const cssRe = /(\/\*[\s\S]*?\*\/)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(#[a-fA-F0-9]{3,8}\b)|(\b\d+\.?\d*(?:px|em|rem|vh|vw|%|s|ms)?\b)|(:[a-zA-Z-]+)|([a-zA-Z-]+)(\s*:)|([{}:;,])|([^{};:,"'\n/]+)/g;
    let m;
    while ((m = cssRe.exec(code)) !== null) {
      if (m[1]) result.push({ type: 'comment', val: m[1] });
      else if (m[2]) result.push({ type: 'string', val: m[2] });
      else if (m[3]) result.push({ type: 'number', val: m[3] });
      else if (m[4]) result.push({ type: 'number', val: m[4] });
      else if (m[5]) result.push({ type: 'keyword', val: m[5] });
      else if (m[6] && m[7]) { result.push({ type: 'fn', val: m[6] }); result.push({ type: 'operator', val: ':' }); }
      else if (m[8]) result.push({ type: 'operator', val: m[8] });
      else result.push({ type: 'text', val: m[9] || m[0] });
    }
    return result;
  }

  // Generic tokenizer for all other languages
  const result = [];
  const kwRe = KW[lang];

  // Build one combined regex
  const patterns = [];
  if (blockComment) patterns.push({ re: /\/\*[\s\S]*?\*\//g, type: 'comment' });
  if (htmlComment) patterns.push({ re: /<!--[\s\S]*?-->/g, type: 'comment' });
  if (singleLineComment) patterns.push({ re: /\/\/[^\n]*/g, type: 'comment' });
  if (hashComment) patterns.push({ re: /#[^\n]*/g, type: 'comment' });
  if (sqlComment) patterns.push({ re: /--[^\n]*/g, type: 'comment' });
  patterns.push({ re: /`(?:[^`\\]|\\.)*`/g, type: 'string' });
  patterns.push({ re: /"(?:[^"\\]|\\.)*"/g, type: 'string' });
  patterns.push({ re: /'(?:[^'\\]|\\.)*'/g, type: 'string' });
  if (kwRe) patterns.push({ re: kwRe, type: 'keyword' });
  // function names: word followed by (
  patterns.push({ re: /\b([a-zA-Z_$][a-zA-Z0-9_$]*)(?=\s*\()/g, type: 'fn' });
  patterns.push({ re: /\b\d+\.?\d*\b/g, type: 'number' });

  // Find all matches with positions, sort
  const matches = [];
  for (const { re, type } of patterns) {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(code)) !== null) {
      matches.push({ start: m.index, end: m.index + m[0].length, type, val: m[0] });
    }
  }
  matches.sort((a, b) => a.start - b.start || b.end - a.end);

  // Merge non-overlapping
  const used = [];
  let last = 0;
  for (const match of matches) {
    if (match.start < last) continue;
    if (match.start > last) result.push({ type: 'text', val: code.slice(last, match.start) });
    result.push({ type: match.type, val: match.val });
    last = match.end;
  }
  if (last < code.length) result.push({ type: 'text', val: code.slice(last) });

  return result;
}

function tokenColor(type, T) {
  switch (type) {
    case 'keyword': return T.keyword;
    case 'string': return T.string;
    case 'number': return T.number;
    case 'comment': return T.comment;
    case 'fn': return T.fn;
    case 'tag': return T.tag;
    case 'attr': return T.attr;
    case 'operator': return T.operator;
    case 'type': return T.type;
    default: return T.text;
  }
}

// ── Formatters ───────────────────────────────────────────────────────────────
async function formatCode(code, lang) {
  if (lang === 'json') {
    try { return JSON.stringify(JSON.parse(code), null, 2); } catch { return code; }
  }
  if (lang === 'sql' || lang === 'mysql' || lang === 'postgresql') {
    try {
      const { format } = await import('sql-formatter');
      return format(code, { language: lang === 'sql' ? 'sql' : lang, keywordCase: 'upper', indentStyle: 'standard' });
    } catch { return code; }
  }
  // JS/TS/JSX: basic indent normalisation (no prettier = no install)
  if (['javascript', 'typescript', 'jsx'].includes(lang)) {
    try {
      // light auto-indent: re-indent braces
      const lines = code.split('\n');
      let indent = 0;
      return lines.map(line => {
        const trimmed = line.trim();
        if (!trimmed) return '';
        if (trimmed.startsWith('}') || trimmed.startsWith(']') || trimmed.startsWith(')')) indent = Math.max(0, indent - 1);
        const out = '  '.repeat(indent) + trimmed;
        const opens = (trimmed.match(/[{[(]/g) || []).length;
        const closes = (trimmed.match(/[}\])]/g) || []).length;
        indent = Math.max(0, indent + opens - closes);
        return out;
      }).join('\n');
    } catch { return code; }
  }
  return code;
}

// ── Main component ───────────────────────────────────────────────────────────

const inputClass = 'rounded-md border border-line bg-surface px-2.5 py-1.5 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent';
const labelClass = 'text-[10px] font-mono uppercase tracking-wider text-ink/40';

export default function CodeScreenshotBeautifierTool() {
  const [code, setCode] = useState(SAMPLES.javascript);
  const [lang, setLang] = useState('javascript');
  const [themeName, setThemeName] = useState('One Dark');
  const [bgPreset, setBgPreset] = useState(BG_PRESETS[0].value);
  const [fontSize, setFontSize] = useState('13px');
  const [padding, setPadding] = useState('32px');
  const [radius, setRadius] = useState('10px');
  const [showLineNums, setShowLineNums] = useState(true);
  const [showDots, setShowDots] = useState(true);
  const [windowTitle, setWindowTitle] = useState('index.js');
  const [scale, setScale] = useState(2);
  const [formatting, setFormatting] = useState(false);

  const previewRef = useRef(null);
  const theme = THEMES[themeName];

  // ── Language change: swap in sample + update window title ────────────────
  const handleLangChange = useCallback((newLang) => {
    setLang(newLang);
    setCode(SAMPLES[newLang] ?? '');
    setWindowTitle(LANG_TITLES[newLang] ?? '');
  }, []);

  // ── Format handler ───────────────────────────────────────────────────────
  const handleFormat = useCallback(async () => {
    setFormatting(true);
    const result = await formatCode(code, lang);
    setCode(result);
    setFormatting(false);
  }, [code, lang]);

  // ── Export ───────────────────────────────────────────────────────────────
  const handleDownload = useCallback(async () => {
    if (!previewRef.current) return;
    try {
      const { toPng } = await import('html-to-image');
      const dataUrl = await toPng(previewRef.current, {
        pixelRatio: scale,
        cacheBust: true,
        // include the full scrollHeight so nothing is cropped
        height: previewRef.current.scrollHeight,
        style: { overflow: 'visible' },
      });
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = 'code-screenshot.png';
      a.click();
    } catch (e) {
      console.error('Export failed:', e);
    }
  }, [scale]);

  // ── Tokens ───────────────────────────────────────────────────────────────
  const lines = code.split('\n');
  const allTokens = lines.map(line => tokenize(line, lang, theme));

  return (
    <div>
      {/* ── Toolbar ── */}
      <div className="mb-4 flex flex-wrap items-end gap-x-4 gap-y-3">
        {/* Language */}
        <div className="flex flex-col gap-1">
          <span className={labelClass}>Language</span>
          <select value={lang} onChange={e => handleLangChange(e.target.value)} className={inputClass}>
            {LANGUAGES.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
          </select>
        </div>

        {/* Theme */}
        <div className="flex flex-col gap-1">
          <span className={labelClass}>Theme</span>
          <select value={themeName} onChange={e => setThemeName(e.target.value)} className={inputClass}>
            {Object.keys(THEMES).map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        {/* Background */}
        <div className="flex flex-col gap-1">
          <span className={labelClass}>Background</span>
          <select value={bgPreset} onChange={e => setBgPreset(e.target.value)} className={inputClass}>
            {BG_PRESETS.map(b => <option key={b.label} value={b.value}>{b.label}</option>)}
          </select>
        </div>

        {/* Font size */}
        <div className="flex flex-col gap-1">
          <span className={labelClass}>Font size</span>
          <select value={fontSize} onChange={e => setFontSize(e.target.value)} className={inputClass}>
            {FONT_SIZES.map(f => <option key={f} value={f}>{f}</option>)}
          </select>
        </div>

        {/* Padding */}
        <div className="flex flex-col gap-1">
          <span className={labelClass}>Padding</span>
          <select value={padding} onChange={e => setPadding(e.target.value)} className={inputClass}>
            {PADDINGS.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>

        {/* Corner radius */}
        <div className="flex flex-col gap-1">
          <span className={labelClass}>Radius</span>
          <select value={radius} onChange={e => setRadius(e.target.value)} className={inputClass}>
            {RADIUS.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>

        {/* Export scale */}
        <div className="flex flex-col gap-1">
          <span className={labelClass}>Export @</span>
          <select value={scale} onChange={e => setScale(Number(e.target.value))} className={inputClass}>
            <option value={1}>1×</option>
            <option value={2}>2× (recommended)</option>
            <option value={3}>3×</option>
          </select>
        </div>

        {/* Toggles */}
        <div className="flex flex-col gap-1">
          <span className={labelClass}>Options</span>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-1.5 cursor-pointer select-none">
              <input type="checkbox" checked={showDots} onChange={e => setShowDots(e.target.checked)}
                className="accent-accent" />
              <span className="text-xs text-ink/60">Window dots</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer select-none">
              <input type="checkbox" checked={showLineNums} onChange={e => setShowLineNums(e.target.checked)}
                className="accent-accent" />
              <span className="text-xs text-ink/60">Line numbers</span>
            </label>
          </div>
        </div>
      </div>

      {/* ── Window title ── */}
      <div className="mb-4 flex items-center gap-3">
        <span className={labelClass}>Window title</span>
        <input
          value={windowTitle}
          onChange={e => setWindowTitle(e.target.value)}
          placeholder="index.js"
          className={`${inputClass} w-48`}
        />
      </div>

      {/* ── Code input ── */}
      <div className="mb-2">
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-sm font-medium text-ink font-body" htmlFor="code-input">Paste code</label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleFormat}
              disabled={formatting}
              className="rounded-md border border-line px-3 py-1.5 text-xs font-medium text-ink hover:border-accent effect-with-hover disabled:opacity-40"
            >
              {formatting ? 'Formatting…' : 'Auto Format'}
            </button>
            <ResetButton onReset={() => setCode('')} label="Clear" />
          </div>
        </div>
        <textarea
          id="code-input"
          value={code}
          onChange={e => setCode(e.target.value)}
          rows={10}
          spellCheck={false}
          className="w-full resize-none rounded-md border border-line bg-surface p-3 font-mono text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent"
        />
      </div>

      {/* ── Live preview + export ── */}
      <div className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <p className={labelClass}>Preview</p>
          <button
            type="button"
            onClick={handleDownload}
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-dark transition-colors"
          >
            ↓ Download PNG
          </button>
        </div>

        {/* Scrollable outer wrapper — only the inner ref is captured */}
        <div className="overflow-auto rounded-lg border border-line bg-base p-4">
          {/* ── Captured region ── */}
          <div
            ref={previewRef}
            style={{
              background: bgPreset,
              padding,
              display: 'inline-block',
              minWidth: '100%',
            }}
          >
            {/* Code window */}
            <div
              style={{
                backgroundColor: theme.bg,
                borderRadius: radius,
                overflow: 'hidden',
                boxShadow: '0 20px 60px rgba(0,0,0,0.35)',
                // no max-height, no overflow:auto → full height always rendered
              }}
            >
              {/* Title bar */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 16px',
                backgroundColor: theme.bg,
                borderBottom: `1px solid ${theme.lineNum}22`,
              }}>
                {showDots && (
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <div style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#ff5f57' }} />
                    <div style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#febc2e' }} />
                    <div style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#28c840' }} />
                  </div>
                )}
                {windowTitle && (
                  <span style={{
                    fontFamily: 'monospace',
                    fontSize: '12px',
                    color: theme.lineNum,
                    flex: 1,
                    textAlign: showDots ? 'center' : 'left',
                    marginRight: showDots ? '42px' : 0,
                  }}>
                    {windowTitle}
                  </span>
                )}
              </div>

              {/* Code body — full height, no scroll */}
              <div style={{
                padding: '16px 0',
                overflowX: 'auto',
              }}>
                <table style={{ borderCollapse: 'collapse', width: '100%' }}>
                  <tbody>
                    {lines.map((_, lineIdx) => (
                      <tr key={lineIdx}>
                        {showLineNums && (
                          <td style={{
                            fontFamily: 'JetBrains Mono, Fira Code, monospace',
                            fontSize,
                            lineHeight: '1.7',
                            color: theme.lineNum,
                            padding: '0 16px 0 20px',
                            textAlign: 'right',
                            userSelect: 'none',
                            minWidth: '2.5em',
                            verticalAlign: 'top',
                          }}>
                            {lineIdx + 1}
                          </td>
                        )}
                        <td style={{
                          fontFamily: 'JetBrains Mono, Fira Code, Consolas, monospace',
                          fontSize,
                          lineHeight: '1.7',
                          padding: `0 24px 0 ${showLineNums ? '8px' : '20px'}`,
                          whiteSpace: 'pre',
                          verticalAlign: 'top',
                        }}>
                          {allTokens[lineIdx].length === 0
                            ? <span style={{ color: theme.text }}>{'\u00A0'}</span>
                            : allTokens[lineIdx].map((tok, ti) => (
                              <span key={ti} style={{ color: tokenColor(tok.type, theme) }}>
                                {tok.val}
                              </span>
                            ))
                          }
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}