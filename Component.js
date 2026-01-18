/**
 * Main Component
 * Root component for the Executive KPI Dashboard application
 * 
 * @module kpidemo/Component
 */
sap.ui.define(["sap/ui/core/UIComponent"], function (UIComponent) {
  "use strict";

  return UIComponent.extend("kpidemo.Component", {
    
    metadata: {
      manifest: "json"
    },

    /**
     * Initialize the application component
     * 
     * @public
     */
    init: function () {
      // Call the base component's init function
      UIComponent.prototype.init.apply(this, arguments);
    }
  });
});
