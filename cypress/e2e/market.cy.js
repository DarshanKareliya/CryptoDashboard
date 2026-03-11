describe("Crypto Terminal E2E", () => {
  const DELAY = 500;

  beforeEach(() => {
    cy.visit("/");
  });

  describe("Initial State & Basic Search", () => {
    it("should load the dashboard and show the market table", () => {
      cy.contains("CryptoDash").should("be.visible");
      cy.contains("Bitcoin", { timeout: 10000 }).should("be.visible");

      
      cy.get("body").then(($body) => {
        if ($body.text().includes("Quick Swap")) {
          cy.contains("Quick Swap").should("be.visible");
        } else {
          cy.contains("Quick Converter").should("be.visible");
        }
      });
    });

    it("should allow searching for a coin", () => {
      cy.get('input[placeholder*="Search for a coin"]').type("Ethereum");
      cy.wait(DELAY);

      cy.contains("Ethereum").should("be.visible");
      cy.contains("Bitcoin").should("not.exist");
    });
  });

  describe("Market Table Functionality", () => {
    it("should handle pagination correctly", () => {
      cy.contains("Page 1").should("be.visible");

      cy.get("button").contains(">").click();
      cy.wait(DELAY);

      cy.contains("Page 2").should("be.visible");
    });
  });
});
