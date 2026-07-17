<?php
return [
    'channels' => [
        'stack' => [
            'driver' => 'stack',
            'channels' => ['single', 'logstash'],
            'ignore_exceptions' => true,
        ],
        'logstash' => [
            'driver' => 'monolog',
            'handler' => \Monolog\Handler\SocketHandler::class,
            'with' => [
                'connectionString' => 'tcp://logstash:5044',
            ],
            'formatter' => \Monolog\Formatter\JsonFormatter::class,
        ],
    ],
];
