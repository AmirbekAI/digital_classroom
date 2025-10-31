import ace from 'ace-builds';
import 'ace-builds/src-noconflict/ext-language_tools';
import 'ace-builds/src-noconflict/ext-searchbox';
import 'ace-builds/src-noconflict/ext-error_marker';

// Global reference to the current editor instance
let globalEditorInstance = null;

export class PythonEditor {
    constructor(options = {}) {
        this.options = {
            defaultCode: ``,
            ...options
        };
        
        this.initializeAceEditor();
        this.initializePyodide();
        
        // Set the global reference to this instance
        globalEditorInstance = this;
    }

    initializeAceEditor() {
        // Initialize Ace editor on the existing div
        this.editor = ace.edit("editor");
        this.editor.setTheme("ace/theme/monokai");
        this.editor.session.setMode("ace/mode/python");
        this.editor.setValue(this.options.defaultCode);
        
        // Enable advanced features
        this.editor.setOptions({
            fontSize: "14px",
            fontFamily: "'Fira Code', 'JetBrains Mono', Consolas, Monaco, Menlo, monospace",
            enableBasicAutocompletion: true,
            enableLiveAutocompletion: true,
            enableSnippets: true,
            showLineNumbers: true,
            showGutter: true,
            highlightActiveLine: true,
            showPrintMargin: false,
            wrap: true,
            tabSize: 4,
            useSoftTabs: true,
            scrollPastEnd: 0.5,
            animatedScroll: true,
            fadeFoldWidgets: true,
            showFoldWidgets: true,
            showInvisibles: false,
            behavioursEnabled: true,
            cursorStyle: 'ace'
        });
        
        // Add keyboard shortcuts
        this.editor.commands.addCommand({
            name: 'run',
            bindKey: {win: 'Ctrl-Enter', mac: 'Command-Enter'},
            exec: () => this.runCode()
        });
        
        this.editor.commands.addCommand({
            name: 'save',
            bindKey: {win: 'Ctrl-S', mac: 'Command-S'},
            exec: () => {
                // Dispatch a custom event that can be listened to in the component
                const event = new CustomEvent('editor:save');
                document.dispatchEvent(event);
            }
        });
        
        // Focus the editor
        setTimeout(() => {
            this.editor.focus();
        }, 100);
    }

    async initializePyodide() {
        try {
            // Access Pyodide from the window object
            this.pyodide = await window.loadPyodide({
                indexURL: "https://cdn.jsdelivr.net/pyodide/v0.24.1/full/"
            });
            console.log("Pyodide loaded successfully");
        } catch (error) {
            console.error("Failed to load Pyodide:", error);
        }
    }

    async runCode() {
        if (!this.pyodide) {
            console.error("Pyodide not initialized");
            return;
        }

        const output = document.getElementById("output");
        const code = this.editor.getValue();

        try {
            output.textContent = "";
            // Set up stdout capture
            this.pyodide.runPython(`
                import sys
                from io import StringIO
                sys.stdout = StringIO()
            `);

            await this.pyodide.runPythonAsync(code);
            const stdout = this.pyodide.runPython("sys.stdout.getvalue()");
            output.textContent = stdout;
        } catch (error) {
            output.textContent = "Error: " + error.message;
        }
    }

    getValue() {
        return this.editor.getValue();
    }

    setValue(code) {
        this.editor.setValue(code);
        this.editor.clearSelection();
        this.editor.moveCursorTo(0, 0);
    }
    
    setTheme(theme) {
        this.editor.setTheme(`ace/theme/${theme}`);
    }
    
    formatCode() {
        // A simple formatter that adjusts indentation
        // In a real app, you might use a more sophisticated formatter
        try {
            const session = this.editor.getSession();
            for (let i = 0; i < session.getLength(); i++) {
                session.indentRows(i, i, "\t");
            }
        } catch (e) {
            console.error("Error formatting code:", e);
        }
    }
    
    getCursorPosition() {
        return this.editor.getCursorPosition();
    }
    
    focus() {
        this.editor.focus();
    }

    insertLLMCode(llmCode) {
        // Get current content
        const currentCode = this.editor.getValue();
        
        // Add a newline separator if there's existing code
        const separator = currentCode.trim() ? '\n\n' : '';
        
        // Append the new code at the bottom
        const newCode = currentCode + separator + llmCode;
        
        // Set the updated content
        this.editor.setValue(newCode);
        
        // Move cursor to the end of the document
        const lastRow = this.editor.session.getLength() - 1;
        const lastColumn = this.editor.session.getLine(lastRow).length;
        this.editor.gotoLine(lastRow + 1, lastColumn);
        
        // Focus the editor
        this.editor.focus();
    }
}

// Export a function to get the global editor instance
export const getGlobalEditorInstance = () => globalEditorInstance; 