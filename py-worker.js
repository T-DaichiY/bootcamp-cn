
importScripts("pyodide/pyodide.js");
let py = null;
onmessage = async (e) => {
  const m = e.data;
  if (m.type === "init") {
    py = await loadPyodide({indexURL: new URL("pyodide/", self.location.href).href});
    py.globals.set("SETUP_SRC", m.setup);
    py.runPython(m.boot);
    postMessage({type: "ready"});
  } else if (m.type === "run") {
    try {
      py.globals.set("Q_ID", m.qid); py.globals.set("Q_CODE", m.code); py.globals.set("Q_TESTS", m.tests);
      const r = py.runPython("run_question(Q_ID, Q_CODE, Q_TESTS)");
      postMessage({type: "result", rid: m.rid, result: JSON.parse(r)});
    } catch (err) {
      postMessage({type: "result", rid: m.rid, result: {err: String(err), out: "", lines: [], passed: false}});
    }
  }
};
