<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

// M-Pesa credentials (replace with your actual credentials in production)
$businessShortCode = "174379";
$passkey = "bfb279c9b398d6e4b0547178739d7c1f4e5282a9f292725b8d6809a5b40ffb390c1";
$consumerKey = "GTAGFyXc4KcHv5tJzG8F8A3yQm2X";
$consumerSecret = "your_consumer_secret_here";
$callbackURL = "https://yourdomain.com/mpesa-callback.php";

// Get the request
$data = json_decode(file_get_contents('php://input'), true);

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($data['amount'])) {
    
    // Get access token
    $token = getAccessToken();
    
    if ($token) {
        // Prepare STK push request
        $phone = $data['phoneNumber'];
        $amount = $data['amount'];
        $accountReference = $data['accountReference'];
        $transactionDesc = $data['transactionDesc'];
        
        // Format phone number (remove +254 or 254, add 254)
        if (strpos($phone, '+254') === 0) {
            $phone = substr($phone, 4);
        } elseif (strpos($phone, '254') === 0) {
            $phone = substr($phone, 3);
        }
        if (strpos($phone, '0') === 0) {
            $phone = substr($phone, 1);
        }
        
        $stkPushData = [
            'BusinessShortCode' => $businessShortCode,
            'Passkey' => $passkey,
            'TransactionType' => 'CustomerPayBillOnline',
            'Amount' => $amount,
            'PartyA' => $phone,
            'PhoneNumber' => $phone,
            'CallBackURL' => $callbackURL,
            'AccountReference' => $accountReference,
            'TransactionDesc' => $transactionDesc,
            'Timestamp' => date('YmdHis'),
        ];
        
        // Create STK push request
        $response = sendSTKPush($token, $stkPushData);
        
        echo json_encode([
            'success' => true,
            'message' => 'STK push initiated',
            'response' => $response
        ]);
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'Failed to get access token'
        ]);
    }
} elseif ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['checkoutRequestID'])) {
    // Check payment status (simplified for demo)
    echo json_encode([
        'success' => true,
        'message' => 'Payment completed successfully',
        'resultCode' => '0'
    ]);
} else {
    echo json_encode([
        'success' => false,
        'message' => 'Invalid request'
    ]);
}

function getAccessToken() {
    global $consumerKey, $consumerSecret;
    
    $url = "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials";
    $credentials = base64_encode($consumerKey . ':' . $consumerSecret);
    
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Authorization: Basic ' . $credentials,
        'Content-Type: application/json'
    ]);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    
    $response = curl_exec($ch);
    $httpcode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    if ($httpcode == 200) {
        $result = json_decode($response, true);
        return isset($result['access_token']) ? $result['access_token'] : null;
    }
    
    return null;
}

function sendSTKPush($token, $data) {
    $url = "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest";
    
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Authorization: Bearer ' . $token,
        'Content-Type: application/json'
    ]);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
    
    $response = curl_exec($ch);
    curl_close($ch);
    
    return json_decode($response, true);
}
?>
