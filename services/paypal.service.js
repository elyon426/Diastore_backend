import paypal from "@paypal/checkout-server-sdk";
import axios from "axios";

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



/**
 * Handle incoming PayPal webhook events
 * @param {Object} body - Webhook payload
 * @param {Object} headers - Webhook HTTP headers (contains signature)
 */

export const handlePaypalWebhook = async (rawBody, headers) => {
  try {
    // 1️⃣ Verify webhook signature
    const webhookId = process.env.PAYPAL_WEBHOOK_ID; // From PayPal Dashboard
    const accessToken = await getPaypalAccessToken();

    const verifyUrl =
      "https://api-m.paypal.com/v1/notifications/verify-webhook-signature";

    // PayPal expects a parsed JSON object of the raw body
    const verificationPayload = {
      auth_algo: headers["paypal-auth-algo"],
      cert_url: headers["paypal-cert-url"],
      transmission_id: headers["paypal-transmission-id"],
      transmission_sig: headers["paypal-transmission-sig"],
      transmission_time: headers["paypal-transmission-time"],
      webhook_id: webhookId,
      webhook_event: JSON.parse(rawBody), // parse raw string here
    };

    const verifyResponse = await axios.post(verifyUrl, verificationPayload, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (verifyResponse.data.verification_status !== "SUCCESS") {
      throw new Error("PayPal webhook signature verification failed");
    }

    // 2️⃣ Extract key fields from webhook
    const body = JSON.parse(rawBody); // parse rawBody once for further use
    const eventType = body.event_type;
    const resource = body.resource;
    const orderId = resource.id; // PayPal order ID
    const internalOrderId = resource.purchase_units?.[0]?.invoice_id; // Optional

    console.log(`PayPal Webhook Received: ${eventType}`);
    console.log(`PayPal Order ID: ${orderId}`);
    console.log(`Internal Order ID: ${internalOrderId}`);

    // 3️⃣ Handle specific events
    switch (eventType) {
      case "CHECKOUT.ORDER.APPROVED":
        console.log(`Order approved: ${orderId}`);
        // Update DB, mark order as approved
        break;

      case "PAYMENT.CAPTURE.COMPLETED":
        console.log(`Payment completed for order: ${orderId}`);
        // Update DB, mark order as paid
        break;

      default:
        console.log(`Unhandled PayPal event type: ${eventType}`);
    }
  } catch (error) {
    console.error("Error handling PayPal webhook:", error);
    throw error; // ensures 500 response to PayPal
  }
};

/**
 * Helper: Get PayPal access token (for API calls)
 */
const getPaypalAccessToken = async () => {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const clientSecret = process.env.PAYPAL_SECRET_KEY;

  const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

  const response = await axios.post(
    "https://api-m.sandbox.paypal.com/v1/oauth2/token",
    "grant_type=client_credentials",
    {
      headers: {
        Authorization: `Basic ${basicAuth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
    }
  );

  return response.data.access_token;
};
