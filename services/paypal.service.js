import paypal from "@paypal/checkout-server-sdk";

const environment = new paypal.core.SandboxEnvironment(
    process.env.PAYPAL_CLIENT_ID,
    process.env.PAYPAL_SECRET_KEY
);
const client = new paypal.core.PayPalHttpClient(environment);

//create an order
export async function createOrder(amount){
    const request = new paypal.orders.OrdersCreateRequest();
    request.prefer("return=representation");
    request.requestBody({
        intent:"CAPTURE",
        purchase_units:[
            {
                amount:{
                    currency_code:"USD",
                    value:amount,
                },
            },
        ],

    });
    const response = await client.execute(request);
    return response.result;
}
//capture payment after approval
export async function captureOrder(orderId){
    const request = new paypal.orders.OrdersCaptureRequest(orderId);
    request.requestBody({});

    const response = await client.execute(request);
    return response.result;//contain payment details

}

