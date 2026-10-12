import 'dotenv/config';
import express from 'express';
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { z } from "zod";
import cors from 'cors';

const app = express();
app.use(cors());

// Initialize the MCP Server
const server = new McpServer({
  name: "sap-ecc-odata-mcp",
  version: "1.0.0",
});

// Mock SAP OData Logic
// In a real scenario, this would use axios to hit SAP ECC OData endpoints with credentials.
const mockSapSync = async (domain, data) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            const sapId = `SAP-${domain}-${Math.floor(Math.random() * 100000)}`;
            resolve({
                success: true,
                sapId,
                message: `Successfully synced ${domain} to SAP ECC via OData.`,
                timestamp: new Date().toISOString()
            });
        }, 1500);
    });
};

// Register Tools
server.tool(
    "push_vendor_to_sap",
    "Pushes a Vendor record to SAP ECC via OData",
    {
        vendorNumber: z.string().describe("The local Vendor Number"),
        vendorName: z.string().describe("The Vendor Name")
    },
    async ({ vendorNumber, vendorName }) => {
        console.log(`[MCP] Syncing Vendor ${vendorNumber} to SAP...`);
        const result = await mockSapSync("VENDOR", { vendorNumber, vendorName });
        return {
            content: [{ type: "text", text: JSON.stringify(result) }]
        };
    }
);

server.tool(
    "push_material_to_sap",
    "Pushes a Material record to SAP ECC via OData",
    {
        materialCode: z.string().describe("The local Material Code"),
        materialName: z.string().describe("The Material Name")
    },
    async ({ materialCode, materialName }) => {
        console.log(`[MCP] Syncing Material ${materialCode} to SAP...`);
        const result = await mockSapSync("MATERIAL", { materialCode, materialName });
        return {
            content: [{ type: "text", text: JSON.stringify(result) }]
        };
    }
);

// We need to keep a reference to the active SSE transport
let globalTransport = null;

app.get("/sse", async (req, res) => {
    console.log("New SSE Connection requested");
    globalTransport = new SSEServerTransport("/message", res);
    await server.connect(globalTransport);
});

app.post("/message", async (req, res) => {
    if (globalTransport) {
        await globalTransport.handlePostMessage(req, res);
    } else {
        res.status(400).send("No active SSE connection");
    }
});

// We can also add a standard REST wrapper for easier Spring Boot integration 
// if Spring Boot doesn't have an MCP client yet.
app.use(express.json());
app.post("/rest/sync-vendor", async (req, res) => {
    const { vendorNumber, vendorName } = req.body;
    const result = await mockSapSync("VENDOR", { vendorNumber, vendorName });
    res.json(result);
});

app.post("/rest/sync-material", async (req, res) => {
    const { materialCode, materialName } = req.body;
    const result = await mockSapSync("MATERIAL", { materialCode, materialName });
    res.json(result);
});

const PORT = process.env.PORT || 8103;
app.listen(PORT, () => {
    console.log(`SAP ECC MCP Server running on port ${PORT}`);
    console.log(`SSE Endpoint: http://localhost:${PORT}/sse`);
    console.log(`REST Fallback Endpoint: http://localhost:${PORT}/rest`);
});
