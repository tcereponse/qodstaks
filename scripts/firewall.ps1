New-NetFirewallRule -DisplayName "Qodstacks Gateway" -Direction Inbound -LocalPort 3100 -Protocol TCP -Action Allow
