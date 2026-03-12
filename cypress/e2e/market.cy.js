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
      cy.get("div.min-h-screen").then(($div) => {
        const isDarkInitially = $div.hasClass("dark");
        cy.get('[data-testid="theme-toggle"]').click();
        cy.wait(DELAY);
        if (isDarkInitially) {
          cy.get('[data-testid="app-wrapper"]').should(
            "not.have.class",
            "dark"
          );
        } else {
          cy.get('[data-testid="app-wrapper"]').should("have.class", "dark");
        }
      });
    });
  });
  describe("Authentication & Profile Management", () => {
    it("should successfully log in and open the user profile menu", () => {
      cy.window().then((win) => {
        const stub = cy.stub(win, "prompt");
        stub.onCall(0).returns("alex.rivera@example.com");
        stub.onCall(1).returns("Password123!");
      });

      cy.get('[data-testid="navbar-login-btn"]').click();
      cy.get("nav", { timeout: 10000 }).should("contain", "A");
      cy.get('[data-testid="user-menu-btn"]').should("be.visible").click();
      cy.get('[data-testid="logout-btn"]').should("be.visible");
      cy.wait(DELAY);
    });

    it("should logout and return to the guest state", () => {
      cy.window().then((win) => {
        const stub = cy.stub(win, "prompt");
        stub.onCall(0).returns("alex.rivera@example.com");
        stub.onCall(1).returns("Password123!");
      });

      cy.get('[data-testid="navbar-login-btn"]').click();
      cy.get("nav", { timeout: 10000 }).should("contain", "A");
      cy.get('[data-testid="user-menu-btn"]').click();
      cy.get('[data-testid="logout-btn"]').click();
      cy.get('[data-testid="navbar-login-btn"]').should("be.visible");
      cy.wait(DELAY);
    });
  });
  describe("Navigation & Coin Details", () => {
    it("should navigate to the details page and verify the data points", () => {
      cy.viewport(1280, 720);

      cy.intercept("GET", "**/coins/bitcoin").as("getCoinDetail");
      cy.intercept("GET", "**/market_chart*").as("getChartData");

      cy.get('[data-testid="market-table"]')
        .contains("Bitcoin")
        .click({ force: true });

      //   cy.contains("Updating Charts", { timeout: 10000 }).should("not.exist");
      cy.contains("Updating Charts", { timeout: 15000 }).should("not.exist");
      cy.get("h2", { timeout: 10000 })
        .should("be.visible")
        .and("contain", "Bitcoin");
      cy.contains("Market Cap Rank", { timeout: 10000 }).should("be.visible");
      cy.get("body").should("contain", "#1");
      cy.contains("← Back to Market").click();
      cy.get('[data-testid="market-table"]').should("be.visible");
    });
  });
  
  describe("Currency Converter", () => {
    beforeEach(() => {
      cy.viewport(1280, 720);
      cy.intercept("GET", "**/simple/price?ids=bitcoin*", {
        body: {
          bitcoin: { eur: 60000 },
        },
      }).as("getPrice");
    });

    it("should calculate the correct fiat value when crypto amount is entered", () => {
      cy.wait("@getPrice");
      cy.get('[data-testid="crypto-input"]').clear().type("2");
      cy.get('[data-testid="fiat-input"]').should("have.value", "120000.00");
    });

    it("should calculate the correct crypto value when fiat amount is entered", () => {
      cy.wait("@getPrice");
      cy.get('[data-testid="fiat-input"]').clear().type("30000");
      cy.get('[data-testid="crypto-input"]').should("have.value", "0.50000000");
    });

    it("should update values when a different coin is selected", () => {
      cy.intercept("GET", "**/simple/price?ids=ethereum*", {
        body: { ethereum: { eur: 2000 } },
      }).as("getEthPrice");

      cy.get('[data-testid="crypto-select"]').select("ethereum");
      cy.wait("@getEthPrice");

      cy.get('[data-testid="crypto-input"]').clear().type("1");

      cy.get('[data-testid="fiat-input"]').should("have.value", "2000.00");
    });
  });
  describe("Theme & UI States", () => {
    it("should toggle between dark and light mode", () => {
      cy.get('[data-testid="app-wrapper"]').should("have.class", "dark");
      cy.get('[data-testid="theme-toggle"]').click();
      cy.get('[data-testid="app-wrapper"]').should("not.have.class", "dark");
      cy.get('[data-testid="theme-toggle"]').click();
      cy.get('[data-testid="app-wrapper"]').should("have.class", "dark");

      cy.wait(DELAY);
    });

    it("should remain functional on mobile viewport", () => {
      cy.viewport("iphone-x");
      cy.get('[data-testid="app-wrapper"]').should("be.visible");
      cy.get("button").contains(/Login/i).should("be.visible");
      cy.get('[data-testid="converter-component"]').should("be.visible");
      cy.wait(DELAY);
    });
  });
});
