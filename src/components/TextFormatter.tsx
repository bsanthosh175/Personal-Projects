import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { 
  Copy, 
  Download, 
  Trash2, 
  Moon, 
  Sun,
  ArrowLeftRight,
  Type
} from "lucide-react";

export const TextFormatter = () => {
  const [inputText, setInputText] = useState("");
  const [outputText, setOutputText] = useState("");
  const [prefix, setPrefix] = useState("");
  const [suffix, setSuffix] = useState("");
  const [delimiter, setDelimiter] = useState("");
  const [delimiterError, setDelimiterError] = useState("");
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("darkMode");
    return saved ? JSON.parse(saved) : false;
  });
  const { toast } = useToast();

  // Dark mode toggle and persistence
  useEffect(() => {
    if (darkMode) document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
    localStorage.setItem("darkMode", JSON.stringify(darkMode));
  }, [darkMode]);

  // Counters
  const charCount = inputText.length;
  const wordCount = inputText.trim() === "" ? 0 : inputText.trim().split(/\s+/).length;

  /**
   * Enhanced Convert Function
   * Handles delimiters containing quotes, single/double quote detection, and fallback defaults.
   */
  const handleConvert = () => {
    const rawDelim = delimiter ?? "";
    if (!rawDelim.trim()) {
      setDelimiterError("Delimiter is required");
      return;
    }
    setDelimiterError("");

    // Split by whitespace
    const tokens = inputText.split(/\s+/).filter(token => token.length > 0);

    // Detect quote presence
    const hasDoubleQuote = rawDelim.includes('"');
    const hasSingleQuote = rawDelim.includes("'");
    let quoteChar: string | null = null;
    if (hasDoubleQuote) quoteChar = '"';
    else if (hasSingleQuote) quoteChar = "'";

    // Remove quote chars from delimiter to get separator
    let sep = rawDelim;
    if (quoteChar) {
      const re = new RegExp(`["']`, "g");
      sep = rawDelim.replace(re, "").trim();
      if (sep === "") sep = ","; // fallback if only quotes given
    }

    // Build formatted output
    let formatted: string;
    if (quoteChar) {
      formatted = tokens
        .map(token => `${quoteChar}${prefix}${token}${suffix}${quoteChar}`)
        .join(sep);
    } else {
      formatted = tokens
        .map(token => `${prefix}${token}${suffix}`)
        .join(rawDelim);
    }

    setOutputText(formatted);
  };

  // Copy to clipboard
  const handleCopy = async (text: string, source: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied!",
        description: `${source} copied to clipboard`,
        className: "bg-success text-success-foreground",
      });
    } catch {
      toast({
        title: "Error",
        description: "Failed to copy to clipboard",
        variant: "destructive",
      });
    }
  };

  // Download CSV (input)
  const handleDownloadCSV = () => {
    if (!inputText.trim()) return;
    const blob = new Blob([inputText], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "input.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast({
      title: "Downloaded!",
      description: "CSV file downloaded successfully",
      className: "bg-success text-success-foreground",
    });
  };

  // Download TXT (output)
  const handleDownloadTXT = () => {
    const blob = new Blob([outputText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "output.txt";
    a.click();
    URL.revokeObjectURL(url);
    toast({
      title: "Downloaded!",
      description: "TXT file downloaded successfully",
      className: "bg-success text-success-foreground",
    });
  };

  // Download Output CSV
  const handleDownloadOutputCSV = () => {
    if (!outputText.trim()) return;
    const blob = new Blob([outputText], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "output.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast({
      title: "Downloaded!",
      description: "Output CSV downloaded successfully",
      className: "bg-success text-success-foreground",
    });
  };

  // Transpose input ↔ output
  const handleTranspose = () => {
    setInputText(outputText);
    setOutputText(inputText);
  };

  // Case Transformations
  const handleLowerCase = () => setOutputText(outputText.toLowerCase());
  const handleUpperCase = () => setOutputText(outputText.toUpperCase());
  const handleProperCase = () => {
    const proper = outputText
      .toLowerCase()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
    setOutputText(proper);
  };

  // Clear
  const handleClear = () => {
    setInputText("");
    setOutputText("");
    setDelimiterError("");
  };

  // Keyboard shortcut (Ctrl + Enter)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        handleConvert();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [inputText, prefix, suffix, delimiter]);

  return (
    <div className="min-h-screen bg-gradient-bg p-4 md:p-8 transition-colors duration-200">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-2">
              Text Formatting Tool
            </h1>
            <p className="text-muted-foreground">
              Transform and format your text with precision and control.
            </p>
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setDarkMode(!darkMode)}
            aria-label="Toggle dark mode"
            className="rounded-full hover:shadow-glow transition-all duration-300"
          >
            {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
        </div>

        {/* Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Input Card */}
          <Card className="flex flex-col shadow-lg hover:shadow-glow transition-all duration-300 border-primary/20">
            <CardHeader className="bg-gradient-primary/5">
              <CardTitle className="flex items-center gap-2">
                <Type className="h-5 w-5 text-primary" />
                <span className="bg-gradient-primary bg-clip-text text-transparent">
                  Input Text
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col space-y-4">
              <div className="flex-1">
                <Textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Enter your text here..."
                  className="min-h-[200px] resize-none"
                  aria-label="Input text area"
                />
                <div className="flex gap-4 mt-2 text-sm text-muted-foreground">
                  <span aria-live="polite">Characters: {charCount}</span>
                  <span aria-live="polite">Words: {wordCount}</span>
                </div>
              </div>

              {/* Inputs for Prefix, Suffix, Delimiter */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <Label htmlFor="prefix" className="text-sm">Prefix</Label>
                  <Input
                    id="prefix"
                    value={prefix}
                    onChange={(e) => setPrefix(e.target.value)}
                    placeholder="e.g., '"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="suffix" className="text-sm">Suffix</Label>
                  <Input
                    id="suffix"
                    value={suffix}
                    onChange={(e) => setSuffix(e.target.value)}
                    placeholder="e.g., '"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="delimiter" className="text-sm">
                    Delimiter <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="delimiter"
                    value={delimiter}
                    onChange={(e) => {
                      setDelimiter(e.target.value);
                      setDelimiterError("");
                    }}
                    placeholder='e.g., ","'
                    className={`mt-1 ${delimiterError ? "border-destructive" : ""}`}
                    aria-invalid={!!delimiterError}
                    aria-describedby={delimiterError ? "delimiter-error" : undefined}
                  />
                  {delimiterError && (
                    <p
                      id="delimiter-error"
                      className="text-xs text-destructive mt-1"
                      role="alert"
                    >
                      {delimiterError}
                    </p>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2 items-center justify-between">
                <div className="flex flex-wrap gap-2">
                  <Button 
                    onClick={handleConvert}
                    className="gap-2 bg-gradient-primary hover:shadow-glow transition-all duration-300"
                    aria-label="Convert text (Ctrl+Enter)"
                  >
                    <Type className="h-4 w-4" />
                    Convert
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => handleCopy(inputText, "Input text")}
                    disabled={!inputText.trim()}
                    className="gap-2"
                  >
                    <Copy className="h-4 w-4" />
                    Copy
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleClear}
                    className="gap-2"
                  >
                    <Trash2 className="h-4 w-4" />
                    Clear
                  </Button>
                </div>
                <Button
                  variant="outline"
                  onClick={handleDownloadCSV}
                  disabled={!inputText.trim()}
                  className="gap-2"
                >
                  <Download className="h-4 w-4" />
                  Download .csv
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Output Card */}
          <Card className="flex flex-col shadow-lg hover:shadow-glow transition-all duration-300 border-accent/20">
            <CardHeader className="bg-gradient-success/5">
              <CardTitle className="flex items-center gap-2">
                <Type className="h-5 w-5 text-accent" />
                <span className="bg-gradient-success bg-clip-text text-transparent">
                  Formatted Text
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col space-y-4">
              <div className="flex-1">
                <Textarea
                  value={outputText}
                  onChange={(e) => setOutputText(e.target.value)}
                  placeholder="Formatted output will appear here..."
                  className="min-h-[200px] resize-none"
                  aria-label="Output text area"
                />
              </div>

              {/* Output Buttons */}
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  onClick={() => handleCopy(outputText, "Output text")}
                  disabled={!outputText.trim()}
                  className="gap-2"
                >
                  <Copy className="h-4 w-4" />
                  Copy
                </Button>
                <Button
                  variant="outline"
                  onClick={handleDownloadTXT}
                  disabled={!outputText.trim()}
                  className="gap-2"
                >
                  <Download className="h-4 w-4" />
                  Download .txt
                </Button>
                <Button
                  variant="outline"
                  onClick={handleDownloadOutputCSV}
                  disabled={!outputText.trim()}
                  className="gap-2"
                >
                  <Download className="h-4 w-4" />
                  Download .csv
                </Button>
                <Button
                  variant="outline"
                  onClick={handleTranspose}
                  disabled={!inputText.trim() && !outputText.trim()}
                  className="gap-2"
                >
                  <ArrowLeftRight className="h-4 w-4" />
                  Transpose
                </Button>
              </div>

              {/* Case Transformations */}
              <div className="pt-2 border-t">
                <Label className="text-sm mb-2 block">Text Case</Label>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={handleLowerCase} disabled={!outputText.trim()}>
                    lowercase
                  </Button>
                  <Button size="sm" variant="outline" onClick={handleUpperCase} disabled={!outputText.trim()}>
                    UPPERCASE
                  </Button>
                  <Button size="sm" variant="outline" onClick={handleProperCase} disabled={!outputText.trim()}>
                    Proper Case
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Footer Section */}
        <div className="mt-6 text-center text-sm text-muted-foreground">
          💡 Tip: Press <kbd className="px-2 py-1 bg-muted rounded">Ctrl+Enter</kbd> to convert quickly
        </div>
        <footer className="mt-8 pt-6 border-t border-border text-center text-sm text-muted-foreground">
          © 2025 Santhosh Kumar Baskaran. All rights reserved.
        </footer>
      </div>

      {/* Live region for accessibility */}
      <div className="sr-only" aria-live="polite" aria-atomic="true"></div>
    </div>
  );
};
