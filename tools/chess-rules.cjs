// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// The same chess.js that the app embeds, for the content tools.
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.join(__dirname,"..");
const html=fs.readFileSync(path.join(root,"app/index.html"),"utf8");
const start=html.indexOf("var Chess = function"),end=html.indexOf("/* export Chess object if using node");
if (start<0||end<0) throw new Error("chess.js not found in app/index.html");
const context=vm.createContext({});
vm.runInContext(html.slice(start,end),context);
exports.Chess=context.Chess;
exports.root=root;
exports.html=html;
