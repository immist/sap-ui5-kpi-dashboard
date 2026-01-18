/**
 * Drilldown Controller
 * Manages the drilldown dialog view with interactive filtering for segment analysis
 * 
 * @module kpidemo/controller/Drilldown
 */
sap.ui.define(["sap/ui/core/mvc/Controller"], function (Controller) {
  "use strict";

  /**
   * Compute insight based on segment margin performance
   * 
   * @private
   * @param {Array} rows - Table data sorted by margin
   * @returns {Object} Insight object with type and text
   */
  function computeInsight(rows) {
    if (!rows || !rows.length) {
      return { 
        type: "Information", 
        text: "No data for current filter." 
      };
    }

    const worst = [...rows].sort((a, b) => a.marginPct - b.marginPct)[0];
    const type = worst.marginPct < 15 ? "Error" : 
                 worst.marginPct < 18 ? "Warning" : "Success";

    return {
      type,
      text: `System insight: Lowest margin in ${worst.region} / Product ${worst.product} (Margin ${worst.marginPct}%). Investigate logistics & supplier costs for this segment.`
    };
  }

  /**
   * Apply regional and product filters to segment data
   * 
   * @private
   * @param {Array} allSegments - All available segment data
   * @param {string} region - Selected region filter
   * @param {string} product - Selected product filter
   * @returns {Object} Filtered data for chart series and table
   */
  function applyFilter(allSegments, region, product) {
    const filtered = (allSegments || []).filter(s =>
      (region === "ALL" || s.region === region) &&
      (product === "ALL" || s.product === product)
    );

    const series = filtered.map(s => ({
      segment: `${s.region}-${s.product}`,
      revenue: s.revenue,
      cost: s.cost,
      marginPct: s.marginPct
    }));

    const table = filtered
      .map(s => ({
        region: s.region,
        product: s.product,
        revenue: s.revenue,
        cost: s.cost,
        marginPct: s.marginPct
      }))
      .sort((a, b) => b.marginPct - a.marginPct);

    return { series, table };
  }

  return Controller.extend("kpidemo.controller.Drilldown", {
    
    /**
     * Initialize controller
     * Data is pre-populated by the parent controller before view creation
     * 
     * @public
     */
    onInit: function () {
      // Data is pre-populated before view creation, so no initialization needed here
    },

    /**
     * Handle filter change event
     * Updates chart and table data based on selected region and product filters
     * 
     * @public
     */
    onFilterChange: function () {
      const oModel = this.getView().getModel("data");
      const oInsights = this.getView().getModel("insights");
      
      if (!oModel || !oInsights) {
        return;
      }

      const region = oModel.getProperty("/filters/region") || "ALL";
      const product = oModel.getProperty("/filters/product") || "ALL";
      const allSegments = oModel.getProperty("/drilldownAllSegments") || [];
      
      const filteredData = applyFilter(allSegments, region, product);

      oModel.setProperty("/drilldown/series", filteredData.series);
      oModel.setProperty("/drilldown/table", filteredData.table);

      oInsights.setProperty("/computedInsight", computeInsight(filteredData.table));
    }
  });
});
