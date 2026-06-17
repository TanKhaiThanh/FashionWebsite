<?php

namespace App\Listeners;

class OrderNotificationListener
{
    public function handle($event)
    {
        // Logic to send email/push notification via RabbitMQ
        // This would interact with the RabbitMQ driver
    }
}
