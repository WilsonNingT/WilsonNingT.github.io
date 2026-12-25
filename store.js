"use strict";

(() => {
  const cart = new Map();
  const cartList = document.getElementById("cart-items");
  const cartTotalEl = document.getElementById("cart-total");
  const navCountEl = document.getElementById("nav-cart-count");
  const cartStatusEl = document.getElementById("cart-status");
  const clearCartBtn = document.getElementById("clear-cart");

  function emitOmnisendEvent(eventName, payload) {
    if (Array.isArray(window.omnisend)) {
      window.omnisend.push(["track", eventName, payload]);
    }
  }

  function renderCart() {
    if (!cartList || !cartTotalEl || !navCountEl) return;
    cartList.replaceChildren();

    let total = 0;
    let count = 0;

    if (cart.size === 0) {
      const emptyLi = document.createElement("li");
      emptyLi.className = "cart-empty";
      emptyLi.textContent = "Your cart is currently empty.";
      cartList.appendChild(emptyLi);
    } else {
      for (const item of cart.values()) {
        const lineTotal = item.price * item.qty;
        total += lineTotal;
        count += item.qty;

        const li = document.createElement("li");
        const nameSpan = document.createElement("span");
        nameSpan.textContent = `${item.title} × ${item.qty}`;
        const priceSpan = document.createElement("span");
        priceSpan.textContent = `$${lineTotal.toFixed(2)}`;
        li.append(nameSpan, priceSpan);
        cartList.appendChild(li);
      }
    }

    cartTotalEl.textContent = `$${total.toFixed(2)}`;
    navCountEl.textContent = String(count);
  }

  document.querySelectorAll(".add-to-cart").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.id;
      const title = btn.dataset.title || "Item";
      const price = Number.parseFloat(btn.dataset.price || "0");
      if (!id) return;

      const existing = cart.get(id);
      if (existing) {
        existing.qty += 1;
      } else {
        cart.set(id, { id, title, price, qty: 1 });
      }

      renderCart();
      if (cartStatusEl) {
        cartStatusEl.textContent = `Added "${title}" to cart.`;
      }

      emitOmnisendEvent("added product to cart", {
        productID: id,
        title,
        price,
        currency: "USD"
      });
    });
  });

  if (clearCartBtn) {
    clearCartBtn.addEventListener("click", () => {
      cart.clear();
      renderCart();
      if (cartStatusEl) {
        cartStatusEl.textContent = "Cart cleared.";
      }
    });
  }

  const form = document.getElementById("newsletter-form");
  const emailInput = document.getElementById("subscriber-email");
  const emailError = document.getElementById("email-error");
  const formStatus = document.getElementById("form-status");
  const submitBtn = document.getElementById("subscribe-btn");

  function validateEmail() {
    if (!emailInput || !emailError) return true;
    const val = emailInput.value.trim();
    if (!val) {
      emailInput.setAttribute("aria-invalid", "true");
      emailError.textContent = "Please enter an email address.";
      return false;
    }
    if (!emailInput.checkValidity()) {
      emailInput.setAttribute("aria-invalid", "true");
      emailError.textContent = "Please enter a valid email address (for example, name@example.com).";
      return false;
    }
    emailInput.removeAttribute("aria-invalid");
    emailError.textContent = "";
    return true;
  }

  if (emailInput) {
    emailInput.addEventListener("blur", () => {
      if (emailInput.value.trim().length > 0) {
        validateEmail();
      }
    });
    emailInput.addEventListener("input", () => {
      if (emailInput.getAttribute("aria-invalid") === "true") {
        validateEmail();
      }
    });
  }

  if (form && emailInput && formStatus && submitBtn) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!validateEmail()) {
        emailInput.focus();
        return;
      }

      const email = emailInput.value.trim();
      submitBtn.disabled = true;
      emitOmnisendEvent("$pageViewed", { page: window.location.href });
      if (Array.isArray(window.omnisend)) {
        window.omnisend.push(["identify", { email }]);
      }

      formStatus.textContent = `Subscribed ${email} for store updates.`;
      form.reset();
      setTimeout(() => {
        submitBtn.disabled = false;
      }, 600);
    });
  }
})();
