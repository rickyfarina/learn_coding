import {EditorView, basicSetup} from 'codemirror';
import {EditorState, Prec} from '@codemirror/state';
import {keymap} from '@codemirror/view';
import {indentWithTab} from '@codemirror/commands';
import {indentUnit, syntaxHighlighting} from '@codemirror/language';
import {python, pythonLanguage} from '@codemirror/lang-python';
import {classHighlighter, highlightCode} from '@lezer/highlight';
export {EditorView, basicSetup, EditorState, Prec, keymap, indentWithTab, indentUnit, syntaxHighlighting, python, pythonLanguage, classHighlighter, highlightCode};
export {marked} from 'marked';
