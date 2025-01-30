import ace from 'ace-builds';

export class PythonEditor {
    constructor(options = {}) {
        this.options = {
            defaultCode: 'print("Hello, World!")',
            ...options
        };
        
        this.initializeAceEditor();
        this.initializePyodide();
    }

    initializeAceEditor() {
        // Initialize Ace editor on the existing div
        this.editor = ace.edit("editor");
        this.editor.setTheme("ace/theme/monokai");
        this.editor.session.setMode("ace/mode/python");
        this.editor.setValue(this.options.defaultCode);
        this.editor.setOptions({
            fontSize: "16px",
            fontFamily: "Consolas, Monaco, Menlo, monospace",
            highlightActiveLine: true,
            showPrintMargin: false,
            wrap: true
        });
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
    }

    insertLLMCode(llmCode) {
        // Get current cursor position
        const cursorPosition = this.editor.getCursorPosition();
        
        // Insert the code at cursor position
        this.editor.session.insert(cursorPosition, llmCode);
        
        // Optionally format/indent the code
        this.editor.commands.exec('indent', this.editor);
    }
} 