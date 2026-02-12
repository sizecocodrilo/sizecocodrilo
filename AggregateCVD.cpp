// ==========================================================================
// AggregateCVD.cpp
// Sierra Chart ACSIL Study - Aggregate Cumulative Volume Delta (CVD)
//
// Aggregates the Delta (AskVolume - BidVolume) from up to 7 user-defined
// symbols and displays the running cumulative sum as a line subgraph.
// ==========================================================================

#include "SierraChart.h"

SCDLLName("Aggregate CVD")

// ---------------------------------------------------------------------------
// Helper: number of external symbols this study supports
// ---------------------------------------------------------------------------
static const int NUM_SYMBOLS = 7;

// ---------------------------------------------------------------------------
SCSFExport scsf_AggregateCVD(SCStudyInterfaceRef sc)
{
    // -----------------------------------------------------------------------
    // Subgraph references
    // -----------------------------------------------------------------------
    SCSubgraphRef CVDLine = sc.Subgraph[0];

    // -----------------------------------------------------------------------
    // Input references – one per symbol
    // -----------------------------------------------------------------------
    SCInputRef InSymbol0 = sc.Input[0];
    SCInputRef InSymbol1 = sc.Input[1];
    SCInputRef InSymbol2 = sc.Input[2];
    SCInputRef InSymbol3 = sc.Input[3];
    SCInputRef InSymbol4 = sc.Input[4];
    SCInputRef InSymbol5 = sc.Input[5];
    SCInputRef InSymbol6 = sc.Input[6];

    // Persistent variable: stores the chart-data index arrays returned by
    // sc.GetChartBaseDataFromSymbol for each external symbol.
    // We use extra arrays starting at index 20 to avoid conflicts.
    // Arrays 20..26  = not used directly; we read via SCBaseDataRef below.

    // -----------------------------------------------------------------------
    // Defaults (run once when the study is first applied)
    // -----------------------------------------------------------------------
    if (sc.SetDefaults)
    {
        sc.GraphName          = "Aggregate CVD";
        sc.GraphRegion        = 1;                // display below the main chart
        sc.AutoLoop           = 1;
        sc.UpdateAlways       = 1;                // needed for real-time updates
        sc.MaintainAdditionalChartDataArrays = 1;
        sc.FreeDivisor        = 0;

        CVDLine.Name          = "Agg CVD";
        CVDLine.DrawStyle     = DRAWSTYLE_LINE;
        CVDLine.PrimaryColor  = RGB(0, 175, 255);
        CVDLine.LineWidth     = 2;
        CVDLine.DrawZeros     = true;

        InSymbol0.Name = "Symbol 1";  InSymbol0.SetString("AAPL");
        InSymbol1.Name = "Symbol 2";  InSymbol1.SetString("MSFT");
        InSymbol2.Name = "Symbol 3";  InSymbol2.SetString("NVDA");
        InSymbol3.Name = "Symbol 4";  InSymbol3.SetString("AMZN");
        InSymbol4.Name = "Symbol 5";  InSymbol4.SetString("GOOGL");
        InSymbol5.Name = "Symbol 6";  InSymbol5.SetString("META");
        InSymbol6.Name = "Symbol 7";  InSymbol6.SetString("TSLA");

        return;
    }

    // -----------------------------------------------------------------------
    // Build a simple array of the symbol strings so we can iterate
    // -----------------------------------------------------------------------
    SCInputRef SymbolInputs[NUM_SYMBOLS] =
    {
        InSymbol0, InSymbol1, InSymbol2, InSymbol3,
        InSymbol4, InSymbol5, InSymbol6
    };

    // -----------------------------------------------------------------------
    // For each bar (AutoLoop iterates sc.Index automatically)
    // -----------------------------------------------------------------------
    const int idx = sc.Index;

    float aggregateDelta = 0.0f;

    for (int s = 0; s < NUM_SYMBOLS; ++s)
    {
        // Skip empty inputs
        const char* symbol = SymbolInputs[s].GetString();
        if (symbol == nullptr || symbol[0] == '\0')
            continue;

        // -----------------------------------------------------------------
        // Retrieve data from external symbol.
        // sc.GetChartBaseDataFromSymbol returns true once the data has been
        // loaded.  We use a unique base-data array index per symbol
        // (20 + s) so they don't collide with each other.
        // -----------------------------------------------------------------
        SCBaseDataRef symbolData;
        int extraArrayIndex = 20 + s;

        // Construct the full symbol request.  The function caches the
        // data internally; calling it on every bar is lightweight after
        // the initial load.
        if (!sc.GetChartBaseDataFromSymbol(symbol, symbolData, extraArrayIndex))
        {
            // Data not yet available – skip this symbol for now.
            continue;
        }

        // Ensure the external data has enough bars for the current index.
        int symbolArraySize = symbolData[SC_ASKvol].GetArraySize();
        if (idx >= symbolArraySize)
            continue;

        // -----------------------------------------------------------------
        // Calculate delta for this symbol at the current bar
        // -----------------------------------------------------------------
        float askVol = symbolData[SC_ASKvol][idx];
        float bidVol = symbolData[SC_BIDVOL][idx];
        float delta  = askVol - bidVol;

        aggregateDelta += delta;
    }

    // -----------------------------------------------------------------------
    // Cumulative sum: current bar = previous bar CVD + this bar's agg delta
    // -----------------------------------------------------------------------
    if (idx == 0)
    {
        CVDLine[idx] = aggregateDelta;
    }
    else
    {
        CVDLine[idx] = CVDLine[idx - 1] + aggregateDelta;
    }
}
