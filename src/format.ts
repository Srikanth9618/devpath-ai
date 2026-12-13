import { Pipe, PipeTransform } from "@angular/core";
import { marked, Renderer } from "marked";
import hljs from "highlight.js/lib/core";
import python from "highlight.js/lib/languages/python";
hljs.registerLanguage("python", python);
@Pipe({ name: "python" })
export class PythonPipe implements PipeTransform {
  transform(text: string) {
    return hljs.highlight(text, { language: "python" }).value;
  }
}
@Pipe({ name: "markdown" })
export class MarkdownPipe implements PipeTransform {
  transform(text: string) {
    const r = new Renderer();
    r.html = () => "";
    r.image = () => "";
    r.link = ({ text }) => text;
    return marked.parse(text, { async: false, renderer: r });
  }
}
