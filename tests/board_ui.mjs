// Exercise the real board renderer without a browser.
import assert from "node:assert/strict";

class FakeNode {
  constructor(tag) {
    this.tag = tag;
    this.children = [];
    this.dataset = {};
    this.style = { setProperty() {} };
    this.className = "";
    this.classList = {
      add: (name) => { this.className += ` ${name}`; },
      contains: (name) => this.className.split(/\s+/).includes(name),
      toggle: () => {}
    };
  }
  append(...children) { for (const child of children) child.parent = this; this.children.push(...children); }
  replaceChildren(...children) { this.children = []; this.append(...children); }
  closest(selector) {
    if (selector.startsWith(".") && this.classList.contains(selector.slice(1))) return this;
    return this.parent?.closest(selector) || null;
  }
  setAttribute(name, value) { this[name] = value; }
  addEventListener() {}
  querySelectorAll(selector) {
    return this.children.flatMap((child) => [
      ...(selector.startsWith(".") && child.classList.contains(selector.slice(1)) ? [child] : []),
      ...child.querySelectorAll(selector)
    ]);
  }
}
globalThis.Node = FakeNode;
globalThis.document = {
  createElement: (tag) => new FakeNode(tag),
  createElementNS: (_, tag) => new FakeNode(tag),
  createTextNode: (text) => Object.assign(new FakeNode("#text"), { textContent: text }),
  addEventListener() {},
  activeElement: null
};

const { createBoardView } = await import("../web/board.js");
const root = new FakeNode("main");
const view = createBoardView(root, {});
const project = { id: "p1", key: "P", name: "Project", color: "#123456" };
const todo = { id: "1", reference: "P-1", title: "Test todo", status: "todo", priority: "normal" };
const boards = [{ project, columns: { todo: [todo] } }, { project: { ...project, id: "p2" }, columns: {} }];
const columns = () => view.scroll.querySelectorAll(".column");

view.render(boards, { mode: "global", search: "", showAll: false });
assert.deepEqual(columns().map((column) => column.dataset.status),
  ["todo", "in_progress", "in_review", "blocker", "todo", "in_progress", "in_review", "blocker"]);
assert.equal(view.visibleCards()[0].dataset.reference, "P-1");

view.render(boards, { mode: "global", search: "no match", showAll: false });
assert.equal(view.visibleCards().length, 0);
assert.equal(columns()[0].dataset.status, "todo");

view.render(boards, { mode: "global", search: "", showAll: true });
assert.deepEqual(columns().map((column) => column.dataset.status),
  Array(2).fill(["backlog", "todo", "in_progress", "in_review", "blocker", "done"]).flat());

view.render([boards[0]], { mode: "project", search: "", showAll: false });
assert.deepEqual(columns().map((column) => column.dataset.status),
  ["backlog", "todo", "in_progress", "in_review", "blocker", "done", "dropped"]);
