document.addEventListener('DOMContentLoaded', () => {
    const backToIndexBtn = document.getElementById("backButton");
    const allButtonsD = document.getElementById('buttonAll');
    const footerLC = document.getElementById('footerLC');
    const footerCL = document.getElementById('footerCL');
    const footerCC = document.getElementById('footerCC');



    const cartSection = document.getElementById('cart-section');
    const sumSubtotal = document.getElementById('sum-subtotal');
    const sumTax = document.getElementById('sum-tax');
    const orderTotal = document.getElementById('order-total');

    const cartContainer = document.getElementById('cart-product-list');
    const cartEmptyMessage = document.getElementById('cartEmptyMessage');
    const clearItemsBtn = document.getElementById('clearItems');
    const processBtn = document.querySelector('.process-btn');




    var idArr = [];

    const userName = document.getElementById("customerName");
    const userEmail = document.getElementById("email");
    const userAddress = document.getElementById("customerAddress");
    const userCity = document.getElementById("customerCity");
    const userState = document.getElementById("customerState");
    const userZip = document.getElementById("customerZip");
    const userCardNum = document.getElementById("cardNum");
    const userCardExp = document.getElementById("cardExp");
    const userCardSec = document.getElementById("cardSec");
    const confirmOrderBtn = document.getElementById("confirmOrder");
    const subtotalC = document.getElementById("subtotal");
    const taxC = document.getElementById("tax");
    const totalC = document.getElementById("total");

    var calculatedSubtotal;
    var totalTax;
    var totalOrder;













    let currentItem = {};
    let personalData = {};



    function clearCheckoutInfo() {

        if (userName) userName.value = "";

        if (userEmail) userEmail.value = "";

        if (userAddress) userAddress.value = "";

        if (userCity) userCity.value = "";

        if (userState) userState.value = "";

        if (userZip) userZip.value = "";

        if (userCardNum) userCardNum.value = "";

        if (userCardExp) userCardExp.value = "";

        if (userCardSec) userCardSec.value = "";



        personalData = {};

    }

    function logAllItems() {
        fetch(`/api/data/`)
            .then(response => response.json())
            .then(dataArray => {
                console.log("--- Logging All Items from data.json ---");
                for (let i = 0; i < dataArray.length; i++) {


                    const item = dataArray[i];
                    console.log(`ID: ${item.id}, Name: ${item.name}, Price: ${item.price}, Is Marked: ${item.isMarked}`);
                }
                console.log("--- End of All Items Log ---");
            })
            .catch(error => console.error("Error fetching all data for logging:", error));
    }





    function setPersonalData(newDataP) {
        return fetch(`/api/personal/`, {
                method: 'PUT',
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(newDataP)
            })
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return response.json();
            })
            .then(updatedInfo => {

                personalData = updatedInfo;



            })
            .catch(error => {
                console.error("Error saving personal data:", error);

            });
    }

    async function fetchProductById(id) {
        try {
            const response = await fetch(`/api/data/`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const dataArray = await response.json();

            const item = dataArray.find(item => item.id === id);

            if (item) {
                console.log(`Found product with ID ${id}:`, item);
                return item;
            } else {
                console.warn(`Product with ID ${id} not found.`);
                return null;
            }
        } catch (error) {
            console.error("Error fetching product by ID:", error);
            return null;
        }
    }


    async function fetchBool(id) {

        try {
            const response = await fetch(`/api/data/`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const dataArray = await response.json();

            const item = dataArray.find(item => item.id === id);

            return dataArray[id].isMarked;

        } catch (error) {
            console.error("Error fetching product by ID:", error);
            return null;
        }

    }


    async function fetchInitialData() {
        try {
            const response = await fetch(`/api/data/`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const dataArray = await response.json();

            console.log(`Initial ALL data loaded:`, dataArray);

            for (var i = 1; i <= 5; i++) {


                if (!dataArray[i]) {

                } else {

                    const item = dataArray[i];

                    var productImage = document.getElementById('productImage' + i);
                    var productName = document.getElementById('productName' + i);
                    var productInfo = document.getElementById('productInfo' + i);
                    var productPrice = document.getElementById('productPrice' + i);

                    var productButton = document.getElementById('productButton' + i);

                    if (productImage) {
                        productImage.src = item.imageName;
                    }
                    if (productName) {
                        productName.textContent = item.name;
                    }
                    if (productInfo) {
                        productInfo.textContent = item.info;
                    }
                    if (productPrice) {
                        productPrice.textContent = "$" + item.price;
                    }

                    if (productButton) {
                        if (item.isMarked === true) {
                            productButton.textContent = "Remove item from cart";
                            productButton.classList.remove('add-to-cart-button');
                            productButton.classList.add('remove-to-cart-button');
                        } else {
                            productButton.textContent = "Add item to cart";
                            productButton.classList.remove('remove-to-cart-button');
                            productButton.classList.add('add-to-cart-button');
                        }
                    }
                }
            }
        } catch (error) {
            console.error("Error fetching initial data:", error);
        }
    }

    async function TrueOrFalse(id, newData) {

        return fetch(`/api/data/${id}`, {
                method: 'PUT',
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(newData)


            }).then(response => response.json()).then(updatedItem => {

                currentItem = updatedItem;

                console.log(currentItem.isMarked);

                return updatedItem;
            })
            .catch(error => console.error("Error in trueOrFalse", error));
    }

    async function initializeCart() {


        if (!cartContainer) return;

        calculatedSubtotal = 0;
        const taxR = 0.06;

        cartContainer.innerHTML = '';

        cartContainer.innerHTML = '<h3 class="cart-section-header">Items in Cart</h3>';

        try {
            const response = await fetch('/api/data/');
            if (!response.ok) throw new Error('Failed to fetch product data.');

            const products = await response.json();
            const markedItems = products.filter(item => item.isMarked === true);



            if (markedItems.length === 0) {
                if (cartEmptyMessage) cartEmptyMessage.style.display = 'block';
                if (clearItemsBtn) clearItemsBtn.disabled = true;
                if (processBtn) processBtn.classList.add('disabled');

                if (sumSubtotal) sumSubtotal.textContent = '$0.00';
                if (sumTax) sumTax.textContent = '$0.00';
                if (orderTotal) orderTotal.textContent = '$0.00';

                return;
            }

            if (cartEmptyMessage) cartEmptyMessage.style.display = 'none';
            if (clearItemsBtn) clearItemsBtn.disabled = false;
            if (processBtn) processBtn.classList.remove('disabled');



            for (let i = 0; i < markedItems.length; i++) {
                const item = markedItems[i];

                const article = document.createElement('article');
                article.classList.add('product-card');
                article.setAttribute('data-id', item.id);

                article.innerHTML = `
                <img src="${item.imageName}" alt="${item.name}" />
                <h3 class="product-name">${item.name}</h3>
                <p class="product-info">${item.info}</p>
                <p class="product-price"> $${item.price.toFixed(2)}</p>
                <button class="remove-to-cart-button" data-id="${item.id}" type="button"> Remove item from cart</button>`;

                calculatedSubtotal += item.price;

                cartContainer.appendChild(article);
            }

            totalTax = calculatedSubtotal * taxR;
            totalOrder = calculatedSubtotal + totalTax;

            if (sumSubtotal) sumSubtotal.textContent = `$${calculatedSubtotal.toFixed(2)}`;
            if (sumTax) sumTax.textContent = `$${totalTax.toFixed(2)}`;
            if (orderTotal) orderTotal.textContent = `$${totalOrder.toFixed(2)}`;

        } catch (error) {
            console.error("Error rendering cart items:", error);
        }
    }

    async function calculateOrderSummary() {
        if (!subtotalC || !taxC || !totalC) return;

        try {
            const response = await fetch('/api/data/');
            if (!response.ok) throw new Error('Failed to fetch product data for checkout.');

            const products = await response.json();
            const markedItems = products.filter(item => item.isMarked === true);

            let subtotal = 0;
            const taxR = 0.06;

            for (let i = 0; i < markedItems.length; i++) {
                subtotal += markedItems[i].price;
            }

            const tax = subtotal * taxR;
            const total = subtotal + tax;

            subtotalC.textContent = `$${subtotal.toFixed(2)}`;
            taxC.textContent = `$${tax.toFixed(2)}`;
            totalC.textContent = `$${total.toFixed(2)}`;

            console.log(`Checkout Summary: Subtotal: ${subtotal.toFixed(2)}, Tax: ${tax.toFixed(2)}, Total: ${total.toFixed(2)}`);

        } catch (error) {
            console.error("Error calculating or displaying checkout summary:", error);
            subtotalC.textContent = '$0.00';
            taxC.textContent = '$0.00';
            totalC.textContent = '$0.00';
        }
    }


    if (footerLC) {
        fetchInitialData();
    }

    if (footerCL) {
        initializeCart();

    }

    if (footerCC) {
        calculateOrderSummary();
    }









    if (allButtonsD) {
        allButtonsD.addEventListener('click', async function(event) {
            if (event.target.classList.contains('add-to-cart-button') || event.target.classList.contains('remove-to-cart-button')) {
                const productId = event.target.getAttribute('data-id');
                if (!productId) return;

                const currentMarkedStatus = await fetchBool(parseInt(productId, 10));

                const newBool = !currentMarkedStatus;

                const newData = { isMarked: newBool };

                await TrueOrFalse(productId, newData);

                const button = event.target;

                if (newBool === true) {
                    button.textContent = "Remove item from cart";
                    button.classList.remove('add-to-cart-button');
                    button.classList.add('remove-to-cart-button');
                } else {
                    button.textContent = "Add item to cart";
                    button.classList.remove('remove-to-cart-button');
                    button.classList.add('add-to-cart-button');

                }
                console.log(idArr);
            }
        });
    }


    if (confirmOrderBtn) {
        confirmOrderBtn.addEventListener('click', async(event) => {
            event.preventDefault();



            let newData2 = {

                "userName": userName.value,
                "userEmail": userEmail.value,
                "userAddress": userAddress.value,
                "userState": userState.value,
                "userCity": userCity.value,
                "userZipcode": userZip.value,
                "userCardNumber": userCardNum.value,
                "userCardExpiration": userCardExp.value,
                "userCardSecurityCode": userCardSec.value


            };

            await setPersonalData(newData2);

            confirmOrderBtn.classList.remove("btn");
            confirmOrderBtn.classList.add("btnG");
            confirmOrderBtn.textContent = "Thank You for Shopping!!"

            logAllItems();
            clearCheckoutInfo();


        })

    }

    if (cartSection) {
        cartSection.addEventListener('click', async function(event) {
            if (event.target.classList.contains('remove-to-cart-button')) {
                const productId = event.target.getAttribute('data-id');
                if (!productId) {

                    return;
                }

                const newData = {
                    isMarked: false
                };


                await TrueOrFalse(parseInt(productId, 10), newData);

                const productCard = event.target.closest('.product-card');
                if (productCard) {
                    productCard.remove();
                }

                initializeCart();
            }
        });
    }




    if (backToIndexBtn) {
        backToIndexBtn.addEventListener('click', () => {
            window.location.href = '/';
        });
    }


})