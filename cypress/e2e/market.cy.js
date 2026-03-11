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
      const alertSpy = cy.stub().as("alertSpy");
      cy.on("window:alert", alertSpy);
      cy.get('[data-testid="watchlist-btn"]').first().click();
      cy.wait(DELAY);
      cy.get("@alertSpy").should(
        "have.been.calledWith",
        "Please login to add to watchlist!"
      );
      cy.wait(DELAY);
    });
    it("should format the price correctly with Euro symbol", () => {
      cy.get('[data-testid="coin-price"]')
        .first()
        .then(($price) => {
          const priceText = $price.text();
          cy.wait(DELAY);
          expect(priceText).to.include("€");
          expect(priceText).to.match(/€\d{1,3}(,\d{3})*/);
          cy.wait(DELAY);
        });
      cy.wait(DELAY);
    });
    it("should toggle the theme class on the main wrapper div", () => {
      cy.get('div.min-h-screen').then(($div) => {
        const isDarkInitially = $div.hasClass("dark");
        cy.get('[data-testid="theme-toggle"]').click();
        cy.wait(DELAY);
        if (isDarkInitially) {
          cy.get('[data-testid="app-wrapper"]').should("not.have.class", "dark");
        } else {
          cy.get('[data-testid="app-wrapper"]').should("have.class", "dark");
        }
      });
    });
    });
  });
