/* High-Yield CCNA 200-301 v1.1 Flashcard Deck (54 Active-Recall Cards) */
window.CCNA_FLASHCARDS = [
  // Domain 1: Network Fundamentals
  { id: "FC-01", domain: "d1", category: "OSI & PDUs", front: "Order the PDUs from Layer 4 down to Layer 1.", back: "Segment (L4) → Packet (L3) → Frame (L2) → Bits (L1).\nMnemonic: Some People Fear Birthdays." },
  { id: "FC-02", domain: "d1", category: "Subnetting", front: "What are the usable host counts for /24 through /30?", back: "/24 = 254 · /25 = 126 · /26 = 62 · /27 = 30 · /28 = 14 · /29 = 6 · /30 = 2.\nFormula: 2^(32 − prefix) − 2." },
  { id: "FC-03", domain: "d1", category: "Subnetting", front: "List the three RFC 1918 Private IPv4 ranges.", back: "• 10.0.0.0/8 (10.0.0.0 – 10.255.255.255)\n• 172.16.0.0/12 (172.16.0.0 – 172.31.255.255)\n• 192.168.0.0/16 (192.168.0.0 – 192.168.255.255)" },
  { id: "FC-04", domain: "d1", category: "IPv4 Special", front: "What is 169.254.0.0/16 used for?", back: "APIPA (Automatic Private IP Addressing / Link-Local, RFC 3927) — self-assigned when DHCP fails." },
  { id: "FC-05", domain: "d1", category: "IPv6 Prefixes", front: "Match the 5 key IPv6 address prefixes: GUA, ULA, Link-Local, Multicast, Loopback.", back: "• GUA: 2000::/3\n• ULA: FC00::/7 (FD00::/8)\n• Link-Local: FE80::/10\n• Multicast: FF00::/8\n• Loopback: ::1/128" },
  { id: "FC-06", domain: "d1", category: "IPv6 EUI-64", front: "What are the 3 steps to convert a 48-bit MAC address into an IPv6 EUI-64 Interface ID?", back: "1. Split MAC in half (24/24 bits)\n2. Insert FFFE in the middle\n3. Flip the 7th bit (U/L bit) of byte 1 (XOR first byte with 0x02)" },
  { id: "FC-07", domain: "d1", category: "IPv6 NDP", front: "Which ICMPv6 messages replace IPv4 ARP?", back: "Neighbor Solicitation (NS) and Neighbor Advertisement (NA) via ICMPv6 NDP (no broadcast in IPv6!)." },
  { id: "FC-08", domain: "d1", category: "TCP vs UDP", front: "Compare TCP vs UDP header size & reliability.", back: "TCP: 20-byte min header, reliable, 3-way handshake, ACKs, flow control.\nUDP: 8-byte fixed header, connectionless, best-effort, low latency (VoIP, DNS, TFTP, NTP)." },
  { id: "FC-09", domain: "d1", category: "Cabling", front: "Max distance for Cat6A copper vs Multimode vs Single-mode Fiber?", back: "• Cat6A Copper: 100 m\n• Multimode (OM3/OM4 10G): ~300–400 m (LED/VCSEL, 50 µm)\n• Single-mode (SMF): several km to 10+ km (Laser, ~9 µm)" },
  { id: "FC-10", domain: "d1", category: "Wireless", front: "What are the 3 non-overlapping 20 MHz channels in 2.4 GHz Wi-Fi?", back: "Channels 1, 6, and 11 (centers spaced 25 MHz apart)." },
  { id: "FC-11", domain: "d1", category: "Topologies", front: "How are switches wired in a Data Center Spine-and-Leaf topology?", back: "Every Leaf connects to EVERY Spine. Never Leaf↔Leaf, never Spine↔Spine. Guarantees predictable 2-hop latency." },
  { id: "FC-12", domain: "d1", category: "Troubleshooting", front: "What typically causes Runts & Late Collisions vs Giants vs CRC errors?", back: "• Runts (<64 B) & Late Collisions → Duplex mismatch\n• Giants (>1518 B) → MTU mismatch\n• CRC errors → Faulty cable, bad SFP, or EMI" },

  // Domain 2: Network Access
  { id: "FC-13", domain: "d2", category: "VLANs", front: "Normal VLAN range vs Extended VLAN range on Catalyst switches?", back: "Normal: 1–1005 (stored in vlan.dat).\nExtended: 1006–4094 (stored in running-config)." },
  { id: "FC-14", domain: "d2", category: "Trunking", front: "How does IEEE 802.1Q handle the Native VLAN?", back: "Transmitted UNTAGGED across the trunk (default VLAN 1). Best practice: move to an unused VLAN on BOTH ends." },
  { id: "FC-15", domain: "d2", category: "DTP", front: "Which DTP mode pair fails to form a trunk?", back: "Dynamic Auto + Dynamic Auto = ACCESS port! All other dynamic/trunk pairs negotiate a trunk." },
  { id: "FC-16", domain: "d2", category: "Trunk Command", front: "Safe command to add VLAN 30 to an existing trunk without wiping other VLANs?", back: "`switchport trunk allowed vlan add 30`\n(Always include the `add` keyword!)" },
  { id: "FC-17", domain: "d2", category: "EtherChannel", front: "LACP vs PAgP negotiation modes?", back: "LACP (802.3ad/802.1AX, Open): active / passive (≥1 active).\nPAgP (Cisco): desirable / auto (≥1 desirable).\nStatic (no protocol): on / on." },
  { id: "FC-18", domain: "d2", category: "CDP vs LLDP", front: "CDP vs LLDP defaults & timers?", back: "CDP: Cisco-only, ON by default (60s/180s).\nLLDP (802.1AB): Vendor-neutral, OFF by default (30s/120s). Enable with `lldp run`." },
  { id: "FC-19", domain: "d2", category: "STP States", front: "5 classic 802.1D states vs 3 Rapid PVST+ (802.1w) states?", back: "802.1D: Disabled, Blocking, Listening, Learning, Forwarding.\n802.1w RSTP: Discarding, Learning, Forwarding." },
  { id: "FC-20", domain: "d2", category: "STP Roles", front: "Name the 4 RSTP port roles and define Alternate vs Backup.", back: "Root, Designated, Alternate (backup path to Root from ANOTHER switch), Backup (redundant port on same segment from SAME switch)." },
  { id: "FC-21", domain: "d2", category: "STP Costs", front: "Classic 802.1D STP port costs for 10M, 100M, 1G, 10G?", back: "10 Mbps = 100 · 100 Mbps = 19 · 1 Gbps = 4 · 10 Gbps = 2." },
  { id: "FC-22", domain: "d2", category: "STP Protect", front: "BPDU Guard vs Root Guard?", back: "BPDU Guard: Err-disables a PortFast edge port on ANY BPDU.\nRoot Guard: Blocks (root-inconsistent) ONLY superior BPDUs." },
  { id: "FC-23", domain: "d2", category: "Wireless CAPWAP", front: "What UDP ports does CAPWAP use?", back: "UDP 5246 = Control (DTLS encrypted).\nUDP 5247 = Data tunnel (LAP ↔ WLC)." },
  { id: "FC-24", domain: "d2", category: "Wireless Modes", front: "Switch port mode for a Local-mode LAP vs a WLC?", back: "Local-mode AP → Access port (mgmt VLAN).\nWLC → 802.1Q Trunk port (all client SSID VLANs).\nFlexConnect (local switching) → Trunk port." },

  // Domain 3: IP Connectivity
  { id: "FC-25", domain: "d3", category: "Routing Logic", front: "What is the #1 tiebreaker when a router forwards a packet?", back: "Longest Prefix Match (most specific /mask length) ALWAYS wins — before AD and before Metric!" },
  { id: "FC-26", domain: "d3", category: "Admin Distance", front: "Memorize default AD values: Connected, Static, eBGP, EIGRP, OSPF, IS-IS, RIP.", back: "C = 0 · S = 1 · eBGP = 20 · Internal EIGRP = 90 · OSPF = 110 · IS-IS = 115 · RIP = 120 · External EIGRP = 170 · iBGP = 200." },
  { id: "FC-27", domain: "d3", category: "Floating Static", front: "How do you configure a backup static default route behind OSPF (AD 110)?", back: "`ip route 0.0.0.0 0.0.0.0 <next-hop> 120`\n(Pick AD strictly > 110 and < 255.)" },
  { id: "FC-28", domain: "d3", category: "IPv6 Routing", front: "Global command required to turn on IPv6 forwarding on a Cisco router?", back: "`ipv6 unicast-routing`\nAnd Link-Local static next-hops MUST include the exit interface!" },
  { id: "FC-29", domain: "d3", category: "OSPF Basics", front: "OSPF IP protocol number & multicast addresses?", back: "IP Protocol 89 (neither TCP nor UDP).\n224.0.0.5 = All OSPF Routers.\n224.0.0.6 = DR / BDR only." },
  { id: "FC-30", domain: "d3", category: "OSPF RID", front: "OSPF Router ID election order?", back: "1. Manual `router-id A.B.C.D`\n2. Highest active Loopback IP\n3. Highest active physical interface IP" },
  { id: "FC-31", domain: "d3", category: "OSPF States", front: "Name all 7 OSPF neighbor states in order.", back: "Down → Init → 2-Way → ExStart → Exchange → Loading → Full.\n(Stuck in ExStart/Exchange = MTU mismatch!)" },
  { id: "FC-32", domain: "d3", category: "OSPF DR/BDR", front: "What makes OSPF DR/BDR election special?", back: "Highest Priority (default 1; 0 = ineligible), then highest RID — AND it is NON-PREEMPTIVE!" },
  { id: "FC-33", domain: "d3", category: "OSPF Cost", front: "OSPF cost formula & default reference bandwidth?", back: "Cost = Reference BW ÷ Interface BW (min 1).\nDefault ref = 100 Mbps (so 1G & 10G both equal cost 1 — fix with `auto-cost reference-bandwidth`)." },
  { id: "FC-34", domain: "d3", category: "OSPF Traps", front: "Does OSPF Process ID need to match between neighbors?", back: "NO — Process ID is locally significant only! Area ID, Subnet, Hello/Dead timers, Auth, and MTU MUST match." },
  { id: "FC-35", domain: "d3", category: "HSRP", front: "HSRP defaults (Priority, Preempt, Timers, Multicast)?", back: "Priority = 100 (higher wins) · Preempt = OFF · Hello 3s / Hold 10s · UDP 1985 · v1: 224.0.0.2 / v2: 224.0.0.102." },
  { id: "FC-36", domain: "d3", category: "FHRP", front: "Which FHRP is open standard vs Cisco-proprietary?", back: "VRRP = Open Standard (RFC 5798, preempt ON).\nHSRP = Cisco (Active/Standby, preempt OFF).\nGLBP = Cisco (Active/Active load balancing)." },

  // Domain 4: IP Services
  { id: "FC-37", domain: "d4", category: "NAT", front: "Define Inside Local vs Inside Global vs Outside Global.", back: "• Inside Local: Private PC IP (192.168.1.10)\n• Inside Global: Translated public IP (203.0.113.5)\n• Outside Global: Real public server IP (8.8.8.8)" },
  { id: "FC-38", domain: "d4", category: "PAT", front: "What keyword turns dynamic NAT into PAT (many-to-one)?", back: "`overload` — e.g. `ip nat inside source list 1 interface Gi0/1 overload`." },
  { id: "FC-39", domain: "d4", category: "DHCP", front: "DHCP DORA order & UDP ports?", back: "Discover → Offer → Request → Acknowledge.\nUDP 67 (Server) / UDP 68 (Client). Relay command: `ip helper-address <server>`." },
  { id: "FC-40", domain: "d4", category: "Syslog", front: "Syslog severity levels 0 through 7?", back: "0 Emergencies · 1 Alerts · 2 Critical · 3 Errors · 4 Warnings · 5 Notifications · 6 Informational · 7 Debugging.\n(Lower # = MORE severe!)" },
  { id: "FC-41", domain: "d4", category: "SNMP", front: "SNMP ports & recommended secure version?", back: "UDP 161 (Get/Set polling) · UDP 162 (Traps/Informs).\nUse SNMPv3 `authPriv` (HMAC authentication + AES encryption)." },
  { id: "FC-42", domain: "d4", category: "NTP", front: "What is NTP Stratum 0 vs Stratum 1 vs Stratum 16?", back: "0 = Atomic/GPS clock · 1 = Server attached to Stratum 0 · 16 = Unsynchronized. Uses UDP port 123." },
  { id: "FC-43", domain: "d4", category: "QoS", front: "VoIP DSCP & CoS markings + Policing vs Shaping?", back: "Voice Media: DSCP EF (46), CoS 5.\nPolicing: Drops/re-marks immediately.\nShaping: Buffers & delays outbound to smooth bursts." },
  { id: "FC-44", domain: "d4", category: "File Transfer", front: "Ports for FTP, TFTP, SCP/SFTP?", back: "FTP = TCP 20/21 · TFTP = UDP 69 (no auth) · SCP & SFTP = TCP 22 (over SSH)." },

  // Domain 5: Security Fundamentals
  { id: "FC-45", domain: "d5", category: "ACLs", front: "Placement rule for Standard vs Extended IPv4 ACLs?", back: "Standard (1–99): Closest to DESTINATION (src IP only).\nExtended (100–199): Closest to SOURCE (src/dst/proto/port)." },
  { id: "FC-46", domain: "d5", category: "ACLs", front: "What invisible rule sits at the bottom of EVERY Cisco ACL?", back: "Implicit `deny any` (or `deny ip any any`) — evaluated top-down, first match wins!" },
  { id: "FC-47", domain: "d5", category: "AAA", front: "Compare TACACS+ vs RADIUS.", back: "TACACS+ (Cisco, TCP 49): Full-packet encryption, separates A-A-A, per-command CLI auth.\nRADIUS (Open, UDP 1812/1813): Password-only encryption, combines AuthN+AuthZ, Wi-Fi 802.1X." },
  { id: "FC-48", domain: "d5", category: "Layer 2 Sec", front: "What are the 3 Port Security violation modes?", back: "• protect: Drop only (no log/counter)\n• restrict: Drop + counter + log\n• shutdown (DEFAULT): Err-disable port + counter + log" },
  { id: "FC-49", domain: "d5", category: "Layer 2 Sec", front: "What dependency does Dynamic ARP Inspection (DAI) require?", back: "DHCP Snooping! DAI validates ARP replies against the DHCP Snooping binding table (IP–MAC–VLAN–Port)." },
  { id: "FC-50", domain: "d5", category: "Wireless Sec", front: "Key security upgrade introduced in WPA3-Personal?", back: "SAE (Simultaneous Authentication of Equals / Dragonfly) — stops offline dictionary attacks + mandatory PMF (802.11w)." },
  { id: "FC-51", domain: "d5", category: "Passwords", front: "Compare Cisco password types: 0, 5, 7, 8, 9.", back: "0 = Clear text · 7 = Weak reversible Vigenère (`service password-encryption`) · 5 = MD5 · 8 = PBKDF2-SHA256 · 9 = scrypt (strongest)." },

  // Domain 6: Automation & Programmability
  { id: "FC-52", domain: "d6", category: "SDN APIs", front: "Northbound API vs Southbound API in SDN?", back: "Northbound: Apps/Python ↔ Controller (REST/JSON).\nSouthbound: Controller ↔ Switches/Routers (OpenFlow, NETCONF, RESTCONF, SSH)." },
  { id: "FC-53", domain: "d6", category: "HTTP & CRUD", front: "Map CRUD to HTTP verbs + key status codes.", back: "C = POST (201) · R = GET (200) · U = PUT (full) / PATCH (partial) · D = DELETE.\n401 = Unauthenticated · 403 = Forbidden · 404 = Not Found · 500 = Server Error." },
  { id: "FC-54", domain: "d6", category: "Automation Tools", front: "Compare Ansible vs Puppet vs Chef vs Terraform.", back: "• Ansible: Agentless, Push, SSH, YAML Playbooks\n• Puppet: Agent, Pull, TCP 8140, Manifests\n• Chef: Agent, Pull, Ruby Recipes/Cookbooks\n• Terraform: Declarative IaC, HCL (.tf), State file" }
];
