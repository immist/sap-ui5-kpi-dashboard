/**
 * Overview Controller
 * Manages the main KPI dashboard view and handles navigation to the drilldown dialog
 * 
 * @module kpidemo/controller/Overview
 */
sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/m/Dialog",
  "sap/ui/core/mvc/XMLView",
  "sap/m/Button"
], function (Controller, Dialog, XMLView, Button) {
  "use strict";

  return Controller.extend("kpidemo.controller.Overview", {

    /**
     * Navigate to the drilldown dialog with filtered segment analysis
     * Pre-populates all data before view creation to ensure smooth rendering
     * 
     * @public
     * @async
     */
    onNavToDrilldown: async function () {
      // Reuse existing dialog if already created
      if (this._dlg) {
        this._dlg.open();
        return;
      }

      const oDataModel = this.getView().getModel("data");
      const oInsightsModel = this.getView().getModel("insights");
      
      // Pre-populate drilldown data before view creation
      this._prepareFilteredData(oDataModel, oInsightsModel);
      
      // Create and configure the drilldown view
      const oView = await XMLView.create({ 
        viewName: "kpidemo.view.Drilldown"
      });
      
      oView.setModel(oDataModel, "data");
      oView.setModel(oInsightsModel, "insights");

      // Create dialog with drilldown content
      this._dlg = new Dialog({
        title: "Drilldown (Analytical View)",
        contentWidth: "980px",
        contentHeight: "650px",
        resizable: true,
        draggable: true,
        content: [oView],
        endButton: new Button({
          text: "Close",
          press: () => this._dlg.close()
        })
      });

      this.getView().addDependent(this._dlg);
      this._dlg.open();
    },

    /**
     * Prepare filtered segment data and insights based on current filters
     * 
     * @private
     * @param {sap.ui.model.json.JSONModel} oDataModel - The data model
     * @param {sap.ui.model.json.JSONModel} oInsightsModel - The insights model
     */
    _prepareFilteredData: function (oDataModel, oInsightsModel) {
      const region = oDataModel.getProperty("/filters/region") || "ALL";
      const product = oDataModel.getProperty("/filters/product") || "ALL";
      const allSegments = oDataModel.getProperty("/drilldownAllSegments") || [];
      
      // Filter segments based on current selection
      const filtered = this._filterSegments(allSegments, region, product);
      
      // Transform data for chart and table
      const series = this._transformToChartData(filtered);
      const table = this._transformToTableData(filtered);
      
      // Update model with filtered data
      oDataModel.setProperty("/drilldown/series", series);
      oDataModel.setProperty("/drilldown/table", table);
      
      // Compute and set insight
      this._updateInsight(table, oInsightsModel);
    },

    /**
     * Filter segments by region and product
     * 
     * @private
     * @param {Array} segments - Array of segment objects
     * @param {string} region - Selected region filter
     * @param {string} product - Selected product filter
     * @returns {Array} Filtered segments
     */
    _filterSegments: function (segments, region, product) {
      return segments.filter(s =>
        (region === "ALL" || s.region === region) &&
        (product === "ALL" || s.product === product)
      );
    },

    /**
     * Transform segment data for chart visualization
     * 
     * @private
     * @param {Array} segments - Filtered segment data
     * @returns {Array} Chart-ready data
     */
    _transformToChartData: function (segments) {
      return segments.map(s => ({
        segment: `${s.region}-${s.product}`,
        revenue: s.revenue,
        cost: s.cost,
        marginPct: s.marginPct
      }));
    },

    /**
     * Transform segment data for table display
     * 
     * @private
     * @param {Array} segments - Filtered segment data
     * @returns {Array} Table-ready data, sorted by margin percentage (descending)
     */
    _transformToTableData: function (segments) {
      return segments
        .map(s => ({
          region: s.region,
          product: s.product,
          revenue: s.revenue,
          cost: s.cost,
          marginPct: s.marginPct
        }))
        .sort((a, b) => b.marginPct - a.marginPct);
    },

    /**
     * Update computed insight based on segment performance
     * 
     * @private
     * @param {Array} tableData - Sorted table data
     * @param {sap.ui.model.json.JSONModel} oInsightsModel - The insights model
     */
    _updateInsight: function (tableData, oInsightsModel) {
      if (tableData.length === 0) {
        return;
      }

      const worst = tableData[tableData.length - 1];
      const type = worst.marginPct < 15 ? "Error" : 
                   worst.marginPct < 18 ? "Warning" : "Success";
      
      oInsightsModel.setProperty("/computedInsight", {
        type,
        text: `System insight: Lowest margin in ${worst.region} / Product ${worst.product} (Margin ${worst.marginPct}%). Investigate logistics & supplier costs for this segment.`
      });
    }
  });
});
