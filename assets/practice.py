# Practice stand-ins for libraries that need a key, a server or a big download.
# They have the same names and the same shape as the real libraries, so lesson code can run in the browser.
# The "model" here only follows a few simple rules. It is not an AI.
import sys, re, json, types as _t


def _module(name, **things):
    m = _t.ModuleType(name)
    m.__dict__.update(things)
    m.__practice__ = True
    sys.modules[name] = m
    if "." in name:
        parent, child = name.rsplit(".", 1)
        if parent not in sys.modules:
            _module(parent).__path__ = []
        setattr(sys.modules[parent], child, m)
    return m


class Box:
    """A small object whose fields you can read with a dot or with ["key"]."""
    def __init__(self, **kw): self.__dict__.update(kw)
    def __getitem__(self, k): return self.__dict__[k]
    def __repr__(self): return type(self).__name__ + "(" + ", ".join(f"{k}={v!r}" for k, v in self.__dict__.items()) + ")"


_STOP = set("a an the is are was do does did of to in on at for and or i you we it what when how who where which please me my your tell give".split())
def _words(s): return [w for w in re.findall(r"[a-z0-9]+", s.lower()) if w not in _STOP]


def _reply(system, turns):
    text = turns[-1][1]
    low, sysl = text.lower(), (system or "").lower()
    both = sysl + " " + low
    ctx = re.search(r"context:\s*(.*?)\s*question:\s*(.*)", text, re.S | re.I)
    if ctx:
        q = set(_words(ctx.group(2)))
        best, score = "", 0
        for s in re.split(r"(?<=[.!?])\s+|\n", ctx.group(1)):
            hit = sum(1 for w in _words(s) if any(w[:4] == x[:4] for x in q))
            if hit > score: best, score = s.strip(), hit
        return best or "I do not know."
    if "positive" in both and "negative" in both:
        bad = r"slow|error|bad|hate|crash|broken|worst|terrible|bug|poor|late"
        return "negative" if re.search(bad, low) else "positive"
    if "json" in both:
        m = re.search(r"([A-Z][a-z]+) is (\d+)", text)
        return json.dumps({"name": m.group(1), "age": int(m.group(2))}) if m else "{}"
    if "my name" in low and "what" in low:
        for who, said in turns[:-1]:
            m = re.search(r"my name is (\w+)", said, re.I)
            if who == "user" and m: return f"Your name is {m.group(1)}."
        return "I do not know your name. You have not told me in this conversation."
    m = re.search(r"my name is (\w+)", text, re.I)
    if m: return f"Nice to meet you, {m.group(1)}!"
    for place, city in {"france": "Paris", "india": "New Delhi", "japan": "Tokyo", "germany": "Berlin", "tamil nadu": "Chennai", "italy": "Rome", "spain": "Madrid"}.items():
        if "capital" in low and place in low: return city + "."
    if re.search(r"\b(hello|hi|hey)\b", low): return "Hello! I am the practice model."
    return "I am only a small practice model. Try asking for the capital of a country, or run this code with a real model."


def _text(c):
    if isinstance(c, str): return c
    out = []
    for b in c or []:
        t = b.get("text") if isinstance(b, dict) else getattr(b, "text", None)
        if t: out.append(t)
    return " ".join(out)


# ---------- openai ----------
class OpenAI:
    def __init__(self, api_key=None, base_url=None, **kw):
        self.responses, self.chat = Box(create=self._responses, parse=self._parse), Box(completions=Box(create=self._chat))
    def _parse(self, *, text_format, **kw):
        r = self._responses(**kw); r.output_parsed = _fill(text_format, " ".join(_text(m["content"]) for m in kw["input"] if m["role"] == "user") if not isinstance(kw["input"], str) else kw["input"]); r.output_text = r.output_parsed.model_dump_json(); return r
    def _responses(self, *, model, input, instructions=None, stream=False, **kw):
        turns = [("user", input)] if isinstance(input, str) else [(m["role"], _text(m["content"])) for m in input if m["role"] != "system"]
        text = _reply(instructions, turns)
        if stream: return iter([Box(type="response.output_text.delta", delta=p) for p in re.findall(r"\S+\s*", text)] + [Box(type="response.completed")])
        return Box(model=model, output_text=text, usage=_usage(turns, text))
    def _chat(self, *, model, messages, **kw):
        system = " ".join(_text(m["content"]) for m in messages if m["role"] == "system")
        text = _reply(system, [(m["role"], _text(m["content"])) for m in messages if m["role"] != "system"])
        return Box(model=model, choices=[Box(index=0, message=Box(role="assistant", content=text), finish_reason="stop")])


def _usage(turns, text): return Box(input_tokens=max(1, sum(len(t) for _, t in turns) // 4), output_tokens=max(1, len(text) // 4))

def _fill(model, text):
    """Finds simple values for the fields of a pydantic model in the text, as a real model would."""
    from pydantic import TypeAdapter
    out, names, nums = {}, re.findall(r"\b[A-Z][a-z]+\b", text), re.findall(r"\d+(?:\.\d+)?", text)
    for k, f in model.model_fields.items():
        t, mail = f.annotation, re.search(r"[\w.]+@[\w.]+\w", text)
        if "mail" in k and mail: v = mail.group(0)
        elif t in (int, float): v = nums.pop(0) if nums else 0
        elif t is bool: v = bool(re.search(k.split("_")[0], text, re.I))
        elif getattr(t, "__args__", None) and all(isinstance(a, str) for a in t.__args__): v = next((a for a in t.__args__ if a.lower() in text.lower()), t.__args__[0])
        elif t is str: v = names.pop(0) if names else text[:40]
        else: v = names
        out[k] = v
    return model(**out)

class _Stream:
    def __init__(self, done): self._m = done
    def __enter__(self): return self
    def __exit__(self, *a): return False
    @property
    def text_stream(self): return iter(re.findall(r"\S+\s*", self._m.content[0].text))
    def get_final_message(self): return self._m


# ---------- anthropic ----------
class Anthropic:
    def __init__(self, api_key=None, **kw): self.messages = Box(create=self._create, stream=self._stream, parse=self._parse)
    def _create(self, *, model, max_tokens, messages, system=None, tools=None, **kw):
        last = messages[-1]["content"]
        if not isinstance(last, str):
            for b in last:
                if isinstance(b, dict) and b.get("type") == "tool_result":
                    return self._done(f"Here is what I found: {_text(b['content'])}.")
        if tools and isinstance(last, str):
            m = re.search(r"\bin ([A-Z][a-z]+)", last)
            for t in tools:
                need = t["input_schema"].get("required", [])
                if m and len(need) == 1 and set(_words(t["description"])) & set(_words(last)):
                    return Box(role="assistant", stop_reason="tool_use", content=[Box(type="tool_use", id="toolu_practice", name=t["name"], input={need[0]: m.group(1)})])
        return self._done(_reply(system, [(x["role"], _text(x["content"])) for x in messages]))
    def _done(self, text): return Box(role="assistant", stop_reason="end_turn", content=[Box(type="text", text=text)], usage=Box(input_tokens=12, output_tokens=max(1, len(text) // 4)))
    def _stream(self, **kw): return _Stream(self._create(**kw))
    def _parse(self, *, output_format, **kw):
        m = self._create(**kw); m.parsed_output = _fill(output_format, " ".join(_text(x["content"]) for x in kw["messages"] if x["role"] == "user")); m.content = [Box(type="text", text=m.parsed_output.model_dump_json())]; return m


# ---------- google-genai ----------
class _Client:
    def __init__(self, **kw): self.models = Box(generate_content=self._gen)
    def _gen(self, *, model, contents, config=None):
        system = getattr(config, "system_instruction", None) if not isinstance(config, dict) else config.get("system_instruction")
        return Box(text=_reply(system, [("user", contents if isinstance(contents, str) else _text(contents))]))


# ---------- ollama ----------
def _ollama_chat(model="", messages=None, **kw):
    text = _reply(None, [(m["role"], m["content"]) for m in messages])
    return Box(model=model, message=Box(role="assistant", content=text), done=True)


# ---------- word vectors (used by the two stand-ins below) ----------
def _embed(texts, size=384):
    import numpy as np, zlib
    out = np.zeros((len(texts), size), dtype="float32")
    for i, t in enumerate(texts):
        for w in _words(t): out[i, zlib.crc32(w[:5].encode()) % size] += 1
        n = np.linalg.norm(out[i])
        if n: out[i] /= n
    return out


class SentenceTransformer:
    def __init__(self, name="", **kw): self.name = name
    def encode(self, texts, **kw):
        one = isinstance(texts, str)
        v = _embed([texts] if one else list(texts))
        return v[0] if one else v
    def similarity(self, a, b):
        import numpy as np
        a, b = np.atleast_2d(a), np.atleast_2d(b)
        return (a / (np.linalg.norm(a, axis=1, keepdims=True) + 1e-9)) @ (b / (np.linalg.norm(b, axis=1, keepdims=True) + 1e-9)).T


# ---------- faiss ----------
class _Index:
    def __init__(self, d): self.d, self._v = d, None
    @property
    def ntotal(self): return 0 if self._v is None else len(self._v)
    def add(self, x):
        import numpy as np
        x = np.asarray(x, dtype="float32")
        assert x.ndim == 2 and x.shape[1] == self.d, f"expected shape (n, {self.d}), got {x.shape}"
        self._v = x if self._v is None else np.vstack([self._v, x])
    def search(self, q, k):
        import numpy as np
        q = np.asarray(q, dtype="float32")
        s = self._score(q); order = np.argsort(s * self._sign, axis=1, kind="stable")[:, :k]
        return np.take_along_axis(s, order, 1), order
class IndexFlatL2(_Index):
    _sign = 1
    def _score(self, q): return ((q[:, None, :] - self._v[None]) ** 2).sum(-1)
class IndexFlatIP(_Index):
    _sign = -1
    def _score(self, q): return q @ self._v.T


# ---------- chromadb ----------
class _Collection:
    def __init__(self, name): self.name, self._rows = name, {}
    def add(self, ids, documents=None, metadatas=None, embeddings=None):
        for i, id_ in enumerate(ids):
            if id_ not in self._rows: self._rows[id_] = (documents[i] if documents else None, metadatas[i] if metadatas else None)
    def upsert(self, ids, documents=None, metadatas=None, embeddings=None):
        for i, id_ in enumerate(ids): self._rows[id_] = (documents[i] if documents else None, metadatas[i] if metadatas else None)
    def count(self): return len(self._rows)
    def delete(self, ids):
        for i in ids: self._rows.pop(i, None)
    def query(self, query_texts, n_results=10, where=None):
        rows = [(i, d, m) for i, (d, m) in self._rows.items() if not where or all((m or {}).get(k) == v for k, v in where.items())]
        out = {"ids": [], "documents": [], "metadatas": [], "distances": []}
        for q in query_texts:
            if rows:
                dist = 1 - (_embed([q]) @ _embed([r[1] for r in rows]).T)[0]
                pick = sorted(range(len(rows)), key=lambda i: dist[i])[:n_results]
            else: pick = []
            out["ids"].append([rows[i][0] for i in pick]); out["documents"].append([rows[i][1] for i in pick])
            out["metadatas"].append([rows[i][2] for i in pick]); out["distances"].append([float(dist[i]) for i in pick])
        return out
class _Chroma:
    def __init__(self, *a, **kw): self._c = {}
    def get_or_create_collection(self, name, **kw): return self._c.setdefault(name, _Collection(name))
    def create_collection(self, name, **kw):
        if name in self._c: raise ValueError(f"Collection [{name}] already exists")
        return self.get_or_create_collection(name)
    def get_collection(self, name, **kw): return self._c[name]


# ---------- langgraph ----------
START, END = "__start__", "__end__"
class StateGraph:
    def __init__(self, state): self.nodes, self.edges, self.choices = {}, {}, {}
    def add_node(self, name, fn=None):
        if fn is None: name, fn = name.__name__, name
        self.nodes[name] = fn; return self
    def add_edge(self, a, b): self.edges.setdefault(a, []).append(b); return self
    def add_conditional_edges(self, a, choose, names=None): self.choices[a] = (choose, names); return self
    def compile(self, **kw):
        if START not in self.edges and START not in self.choices: raise ValueError("Graph must have an entrypoint: add at least one edge from START to another node")
        return _App(self)
class _App:
    def __init__(self, g): self.g = g
    def _next(self, node, state):
        if node in self.g.choices:
            choose, names = self.g.choices[node]; to = choose(state)
            return names[to] if names else to
        return (self.g.edges.get(node) or [END])[0]
    def invoke(self, state, config=None):
        state = dict(state); node = self._next(START, state)
        for _ in range((config or {}).get("recursion_limit", 25)):
            if node == END: return state
            if node not in self.g.nodes: raise ValueError(f"No node called {node!r}")
            state.update(self.g.nodes[node](state) or {}); node = self._next(node, state)
        raise RecursionError("Recursion limit reached without hitting a stop condition. Check that your graph can reach END.")


# ---------- fastapi ----------
class HTTPException(Exception):
    def __init__(self, status_code, detail=None, headers=None): self.status_code, self.detail = status_code, detail
class FastAPI:
    def __init__(self, title="FastAPI", **kw): self.title, self.routes = title, []
    def _route(self, method, path, status_code=200, **kw):
        def keep(fn): self.routes.append((method, path, fn, status_code)); return fn
        return keep
def _verb(v): return lambda self, path, **kw: self._route(v, path, **kw)
for _v in ("get", "post", "put", "patch", "delete"): setattr(FastAPI, _v, _verb(_v.upper()))


class _Response:
    def __init__(self, code, data): self.status_code, self._data = code, data
    def json(self): return json.loads(json.dumps(self._data))
    @property
    def text(self): return json.dumps(self._data, separators=(",", ":"))


class TestClient:
    __test__ = False
    def __init__(self, app): self.app = app
    def request(self, method, url, params=None, json=None):
        import inspect, urllib.parse as up
        from pydantic import BaseModel, TypeAdapter, ValidationError
        path, _, qs = url.partition("?")
        query = dict(up.parse_qsl(qs)); query.update({k: str(v) for k, v in (params or {}).items()})
        seen = False
        for verb, pattern, fn, ok in self.app.routes:
            m = re.fullmatch(re.sub(r"\{(\w+)(:path)?\}", lambda k: f"(?P<{k.group(1)}>{'.+' if k.group(2) else '[^/]+'})", pattern), path)
            if not m: continue
            seen = True
            if verb != method: continue
            args, bad = {}, []
            for name, p in inspect.signature(fn).parameters.items():
                kind = p.annotation if p.annotation is not p.empty else None
                if inspect.isclass(kind) and issubclass(kind, BaseModel):
                    where, value = ["body"], json if json is not None else {}
                elif name in m.groupdict(): where, value = ["path", name], up.unquote(m.group(name))
                elif name in query: where, value = ["query", name], query[name]
                elif p.default is not p.empty: args[name] = p.default; continue
                else: bad.append({"type": "missing", "loc": ["query", name], "msg": "Field required", "input": None}); continue
                try: args[name] = TypeAdapter(kind).validate_python(value) if kind else value
                except ValidationError as e: bad += [{"type": x["type"], "loc": where + list(x["loc"]), "msg": x["msg"], "input": x["input"]} for x in e.errors()]
            if bad: return _Response(422, {"detail": bad})
            try: result = fn(**args)
            except HTTPException as e: return _Response(e.status_code, {"detail": e.detail})
            if inspect.iscoroutine(result):
                try: result.send(None)
                except StopIteration as e: result = e.value
            return _Response(ok, result.model_dump() if isinstance(result, BaseModel) else result)
        return _Response(405 if seen else 404, {"detail": "Method Not Allowed" if seen else "Not Found"})
    def get(self, url, **kw): return self.request("GET", url, **kw)
    def post(self, url, **kw): return self.request("POST", url, **kw)
    def put(self, url, **kw): return self.request("PUT", url, **kw)
    def patch(self, url, **kw): return self.request("PATCH", url, **kw)
    def delete(self, url, **kw): return self.request("DELETE", url, **kw)


_module("openai", OpenAI=OpenAI)
_module("anthropic", Anthropic=Anthropic)
_module("google").__path__ = []
_module("google.genai", Client=_Client).__path__ = []
_module("google.genai.types", GenerateContentConfig=lambda **kw: Box(**kw))
_module("ollama", chat=_ollama_chat)
_module("sentence_transformers", SentenceTransformer=SentenceTransformer)
_module("faiss", IndexFlatL2=IndexFlatL2, IndexFlatIP=IndexFlatIP)
_module("chromadb", Client=_Chroma, EphemeralClient=_Chroma, PersistentClient=_Chroma)
_module("langgraph").__path__ = []
_module("langgraph.graph", StateGraph=StateGraph, START=START, END=END)
_module("fastapi", FastAPI=FastAPI, HTTPException=HTTPException).__path__ = []
_module("fastapi.testclient", TestClient=TestClient)


# --- Model Context Protocol -------------------------------------------------
class ToolError(Exception): pass


class MCPServer:
    """Same names as MCPServer in the official Python SDK (version 2), without a connection to a real AI app."""
    def __init__(self, name="MCPServer", **kw): self.name, self._tools, self._res, self._prompts = name, {}, [], {}

    def tool(self, name=None, description=None, **kw):
        if callable(name): raise TypeError("The @tool decorator was used incorrectly. Did you forget to call it? Use @tool() instead of @tool")
        def add(fn): self._tools[name or fn.__name__] = (fn, description or (fn.__doc__ or "").strip()); return fn
        return add

    def resource(self, uri, **kw):
        if callable(uri): raise TypeError("The @resource decorator was used incorrectly. Use @resource('uri')")
        def add(fn): self._res.append((uri, fn)); return fn
        return add

    def prompt(self, name=None, **kw):
        def add(fn): self._prompts[name or fn.__name__] = fn; return fn
        return add

    async def list_tools(self):
        kinds = {int: "integer", float: "number", str: "string", bool: "boolean", list: "array", dict: "object"}
        out = []
        for n, (fn, d) in self._tools.items():
            a = {k: v for k, v in fn.__annotations__.items() if k != "return"}
            out.append(Box(name=n, description=d, input_schema={"type": "object", "properties": {k: {"type": kinds.get(v, "string")} for k, v in a.items()}, "required": list(a)}))
        return out

    async def _call(self, name, arguments):
        from pydantic import TypeAdapter, ValidationError
        if name not in self._tools: raise ToolError(f"Unknown tool: {name}")
        fn, args = self._tools[name][0], {}
        for k, t in fn.__annotations__.items():
            if k == "return" or k not in arguments: continue
            try: args[k] = TypeAdapter(t).validate_python(arguments[k])
            except ValidationError as e: raise ToolError(f"Error executing tool {name}: 1 validation error for {name}Arguments\n{k}\n  {e.errors()[0]['msg']}")
        try:
            r = fn(**args)
            return (await r) if hasattr(r, "__await__") else r
        except ToolError: raise
        except Exception: raise ToolError(f"Error executing tool {name}")

    async def call_tool(self, name, arguments):
        r = await self._call(name, arguments)
        return Box(is_error=False, content=[Box(type="text", text=r if isinstance(r, str) else json.dumps(r))], structured_content={"result": r})

    async def read_resource(self, uri):
        for pattern, fn in self._res:
            m = re.fullmatch(re.sub(r"\\{(\w+)\\}", r"(?P<\1>[^/]+)", re.escape(pattern)), str(uri))
            if m:
                r = fn(**m.groupdict())
                return [Box(content=r if isinstance(r, str) else json.dumps(r), mime_type="text/plain")]
        raise ValueError(f"Unknown resource: {uri}")

    def run(self, transport="stdio", **kw): print(f"{self.name}: on your computer the server now waits for an AI app")


class _McpClient:
    def __init__(self, server, **kw): self._s = server
    async def __aenter__(self): return self
    async def __aexit__(self, *a): return False
    async def list_tools(self): return Box(tools=await self._s.list_tools())
    async def call_tool(self, name, arguments=None):
        try: return await self._s.call_tool(name, arguments or {})
        except ToolError as e: return Box(is_error=True, content=[Box(type="text", text=str(e))], structured_content=None)
    async def read_resource(self, uri): return Box(contents=[Box(uri=uri, mime_type=x.mime_type, text=x.content) for x in await self._s.read_resource(uri)])
    async def list_resources(self): return Box(resources=[Box(uri=u, name=fn.__name__, description=(fn.__doc__ or "").strip()) for u, fn in self._s._res if "{" not in u])
    async def get_prompt(self, name, arguments=None): return Box(messages=[Box(role="user", content=Box(type="text", text=self._s._prompts[name](**(arguments or {}))))])


_module("mcp", Client=_McpClient).__path__ = []
_module("mcp.server", MCPServer=MCPServer).__path__ = []
_module("mcp.server.mcpserver", MCPServer=MCPServer).__path__ = []
_module("mcp.server.mcpserver.exceptions", ToolError=ToolError)
_module("mcp.server.fastmcp", FastMCP=MCPServer)        # the old name (version 1)
