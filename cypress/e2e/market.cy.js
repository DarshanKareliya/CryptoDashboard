describe("Crypto Terminal E2E", () => {
  const DELAY = 1500;

  beforeEach(() => {
    cy.intercept("GET", "**/coins/markets*", {
      body: [
        {
          id: "bitcoin",
          name: "Bitcoin",
          symbol: "btc",
          current_price: 60000,
          image: "",
          price_change_percentage_24h: 2.5,
        },
        {
          id: "ethereum",
          name: "Ethereum",
          symbol: "eth",
          current_price: 2000,
          image: "",
          price_change_percentage_24h: -1.2,
        },
      ],
    }).as("getCoins");

    cy.visit("/");

    cy.wait("@getCoins");
  });

  describe("Checking the initial state", () => {
    it("should display the core dashboard components", () => {
      cy.get('[data-testid="market-table"]', { timeout: 10000 }).should(
        "be.visible"
      );
      cy.get('[data-testid="converter-component"]').should("be.visible");
      cy.get('[data-testid="page-indicator"]').should("contain", "Page 1");
    });

    it("should have converter initialized with 1 BTC", () => {
      cy.get('[data-testid="crypto-input"]').should("have.value", "1");
    });
  });

  describe("Market Table Functionality", () => {
    it("should filter results when searching", () => {
      cy.get('input[placeholder*="Search"]').type("Ethereum");
      cy.wait(DELAY);
      cy.get('[data-testid="market-table"]').should("contain", "Ethereum");
    });
    it("should show an alert when a guest tries to star a coin", () => {
      const alertSpy = cy.stub();
      cy.on("window:alert", alertSpy);
      cy.get('[data-testid="watchlist-btn"]').first().click();
      cy.should(() => {
        expect(alertSpy).to.be.calledWith("Please login to add to watchlist!");
      });
    });
  });
});
