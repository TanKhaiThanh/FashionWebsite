<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>API Gateway - Unified Swagger UI</title>
  <link rel="stylesheet" type="text/css" href="https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.11.8/swagger-ui.css" />
  <link rel="icon" type="image/png" href="https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.11.8/favicon-32x32.png" sizes="32x32" />
  <link rel="icon" type="image/png" href="https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.11.8/favicon-16x16.png" sizes="16x16" />
  <style>
    html
    {
      box-sizing: border-box;
      overflow: -moz-scrollbars-vertical;
      overflow-y: scroll;
    }
    *,
    *:before,
    *:after
    {
      box-sizing: inherit;
    }

    body {
      margin:0;
      background: #fafafa;
    }
    
    /* Căn chỉnh topbar đẹp hơn cho Gateway */
    .topbar {
        background-color: #1b1b1b !important;
    }
  </style>
</head>

<body>
<div id="swagger-ui"></div>

<script src="https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.11.8/swagger-ui-bundle.js"> </script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.11.8/swagger-ui-standalone-preset.js"> </script>
<script>
window.onload = function() {
  
  // Các URLs trỏ trực tiếp tới các service trên localhost ports
  window.ui = SwaggerUIBundle({
    urls: [
      { url: "/api/docs/catalog/api-docs.json", name: "Catalog Service" },
      { url: "/api/docs/auth/api-docs.json", name: "Auth Service" },
      { url: "/api/docs/inventory/api-docs.json", name: "Inventory Service" },
      { url: "/api/docs/order/api-docs.json", name: "Order Service" },
      { url: "/api/docs/payment/api-docs.json", name: "Payment Service" },
      { url: "/api/docs/cart/api-docs.json", name: "Cart Service" },
      { url: "/api/docs/promotion/api-docs.json", name: "Promotion Service" },
      { url: "/api/docs/notification/api-docs.json", name: "Notification Service" },
      { url: "/api/docs/shipping/api-docs.json", name: "Shipping Service" },
      { url: "/api/docs/media/api-docs.json", name: "Media Service" },
    ],
    "urls.primaryName": "Catalog Service", // Mặc định hiển thị Catalog
    dom_id: '#swagger-ui',
    deepLinking: true,
    presets: [
      SwaggerUIBundle.presets.apis,
      SwaggerUIStandalonePreset
    ],
    plugins: [
      SwaggerUIBundle.plugins.DownloadUrl
    ],
    layout: "StandaloneLayout",
    docExpansion: "none",
    filter: true
  })
}
</script>
</body>
</html>

<?php /**PATH C:\wamp64\www\Luận văn tốt nghiệp (Fashion Website)\FashionWebsite\backend\api-gateway\resources\views/swagger-unified.blade.php ENDPATH**/ ?>