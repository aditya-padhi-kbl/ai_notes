# System Overview

Here is how requests flow through the app:

```mermaid
flowchart LR
  Client[Browser] --> Server[Next.js Server Component]
  Server --> Markdown[fs.readFile .md]
  Client --> Mermaid[MermaidDiagram SVG]
```
