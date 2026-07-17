<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class RegisterServiceCommand extends Command
{
    protected $signature = 'consul:register {serviceName} {--port=80}';
    protected $description = 'Register the service with Consul';

    public function handle()
    {
        $serviceName = $this->argument('serviceName');
        $port = (int) $this->option('port');
        
        $consulUrl = env('CONSUL_URL', 'http://consul:8500');

        $payload = [
            'ID' => $serviceName,
            'Name' => $serviceName,
            'Address' => $serviceName,
            'Port' => $port,
            'Check' => [
                'HTTP' => "http://{$serviceName}:{$port}/up",
                'Interval' => '30s',
                'Timeout' => '30s',
                'DeregisterCriticalServiceAfter' => '90m'
            ]
        ];

        try {
            $response = Http::timeout(30)->put("{$consulUrl}/v1/agent/service/register", $payload);
            if ($response->successful()) {
                $this->info("Service {$serviceName} registered successfully at {$serviceName}:{$port}");
            } else {
                $this->error("Failed to register service with Consul: " . $response->body());
            }
        } catch (\Exception $e) {
            $this->error("Error connecting to Consul: " . $e->getMessage());
        }
    }
}
