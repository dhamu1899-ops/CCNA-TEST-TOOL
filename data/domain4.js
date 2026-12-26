window.CCNA_QUESTIONS = (window.CCNA_QUESTIONS || []).concat([
  {
    id: "D4-01",
    domain: "d4",
    subtopic: "NAT & PAT",
    difficulty: "medium",
    type: "single",
    objective: "4.1",
    prompt: "In Cisco NAT terminology, which address represents a private internal host's IP address AFTER it has been translated to a public IPv4 address for Internet access?",
    options: [
      { id: "A", text: "Inside Local", why: "Inside Local is the host's ORIGINAL private RFC 1918 IP address before translation (e.g., 192.168.10.25)." },
      { id: "B", text: "Inside Global", why: "Correct! Inside Global is the public IP address representing an internal host as seen from the outside/Internet (e.g., 203.0.113.10)." },
      { id: "C", text: "Outside Local", why: "Outside Local is how an external host appears inside your internal network (usually identical to Outside Global)." },
      { id: "D", text: "Outside Global", why: "Outside Global is the real public IP address assigned to the external server on the Internet (e.g., 8.8.8.8)." }
    ],
    correct: ["B"],
    explanation: "Inside = our hosts, Outside = remote Internet hosts. Local = internal view (private), Global = public view. So our host's public translated IP = Inside Global!",
    tip: "NAT matrix: Inside Local (PC private) → Inside Global (our public IP) → Outside Global (web server public IP)."
  },
  {
    id: "D4-02",
    domain: "d4",
    subtopic: "NAT & PAT",
    difficulty: "medium",
    type: "single",
    objective: "4.1",
    prompt: "What single keyword turns a dynamic NAT command into Port Address Translation (PAT), allowing thousands of internal hosts to share a single public IPv4 address?",
    options: [
      { id: "A", text: "`static`", why: "`static` maps one fixed private IP 1:1 to one fixed public IP." },
      { id: "B", text: "`overload`", why: "Correct! Appending `overload` (e.g., `ip nat inside source list 1 interface Gi0/1 overload`) enables PAT, distinguishing simultaneous flows by unique source TCP/UDP port numbers." },
      { id: "C", text: "`pool`", why: "`pool` references a group of public IP addresses; without `overload`, it maps only 1:1 until the pool runs out!" },
      { id: "D", text: "`pat-enable`", why: "Not a valid Cisco IOS NAT keyword." }
    ],
    correct: ["B"],
    explanation: "PAT (`overload`) tracks translations using IP + Layer 4 port number (up to ~65,535 ports per protocol per public IP), making it the standard solution for conserving IPv4 addresses.",
    tip: "Also don't forget to mark `ip nat inside` on LAN interfaces and `ip nat outside` on ISP interfaces!"
  },
  {
    id: "D4-03",
    domain: "d4",
    subtopic: "NTP",
    difficulty: "easy",
    type: "single",
    objective: "4.2",
    prompt: "In Network Time Protocol (NTP), what does a **Stratum 1** time server represent?",
    options: [
      { id: "A", text: "A device directly synchronized to a Stratum 0 reference clock (GPS or atomic clock)", why: "Correct! Stratum 0 is the physical hardware clock (GPS, cesium/rubidium atomic clock). A Stratum 1 server attaches directly to Stratum 0; each downstream hop increments the stratum number by 1." },
      { id: "B", text: "An unsynchronized router using its local CMOS clock", why: "An unsynchronized clock reports Stratum 16." },
      { id: "C", text: "The least accurate NTP server in the hierarchy", why: "Lower stratum = CLOSER to the authoritative clock = MORE accurate (Stratum 1 is best among networked servers)." },
      { id: "D", text: "A client that only requests time once per week", why: "Stratum measures hop distance from the authoritative time source, not polling frequency." }
    ],
    correct: ["A"],
    explanation: "NTP hierarchy: Stratum 0 (atomic/GPS hardware) → Stratum 1 (primary server) → Stratum 2 (syncs from Stratum 1) → ... → Stratum 15 max usable. Stratum 16 = unsynchronized. Uses UDP port 123.",
    tip: "Verify NTP sync with `show ntp status` and `show ntp associations` (look for `*` next to the synced master!)."
  },
  {
    id: "D4-04",
    domain: "d4",
    subtopic: "DHCP",
    difficulty: "easy",
    type: "single",
    objective: "4.3",
    prompt: "What is the exact four-message sequence (DORA) a DHCP client uses to obtain a new IPv4 lease?",
    options: [
      { id: "A", text: "Discover → Request → Offer → Acknowledge", why: "Swapped Offer and Request! The server must Offer an IP before the client can Request it." },
      { id: "B", text: "Discover → Offer → Request → Acknowledge", why: "Correct! Client broadcasts Discover (UDP 67) → Server responds Offer (UDP 68) → Client broadcasts Request → Server confirms Acknowledge (ACK)." },
      { id: "C", text: "Demand → Offer → Reserve → Assign", why: "Incorrect acronym terms." },
      { id: "D", text: "Request → Offer → Discover → ACK", why: "Clients always start with Discover when they have no IP address." }
    ],
    correct: ["B"],
    explanation: "DHCP DORA uses UDP port 67 (server) and UDP port 68 (client). Note: `ip dhcp excluded-address` prevents the router from leasing gateway/static server IPs!",
    tip: "Remember: D-O-R-A! Client speaks D & R; Server speaks O & A."
  },
  {
    id: "D4-05",
    domain: "d4",
    subtopic: "DHCP",
    difficulty: "medium",
    type: "cli",
    objective: "4.3",
    prompt: "CLI / Written Answer: Clients in VLAN 20 cannot reach a centralized DHCP server at `10.1.99.10` in another subnet. Inside VLAN 20's SVI (`interface vlan 20`), enter the command to relay DHCP broadcasts to that server.",
    exhibit: "CoreSW(config)# interface vlan 20\nCoreSW(config-if)# ?",
    acceptedAnswers: ["ip helper-address 10.1.99.10"],
    placeholder: "Type the IOS interface relay command",
    hint: "Uses `ip helper-address ...`",
    explanation: "Because routers block Layer 2 broadcasts (`255.255.255.255`), `ip helper-address 10.1.99.10` converts incoming client DHCP broadcasts into unicast packets sent directly to the DHCP server's IP (UDP 67).",
    wrongExamples: [
      { answer: "ip dhcp pool VLAN20", why: "Creates a local DHCP server pool ON the router/switch instead of relaying to the central server." },
      { answer: "ip dhcp relay 10.1.99.10", why: "Incorrect Cisco IOS syntax (it's `ip helper-address`)." },
      { answer: "ip address dhcp", why: "Makes the router interface itself a DHCP client." }
    ],
    tip: "Always place `ip helper-address` on the **client-facing** gateway interface (VLAN 20 SVI or router LAN port)!"
  },
  {
    id: "D4-06",
    domain: "d4",
    subtopic: "Syslog",
    difficulty: "medium",
    type: "single",
    objective: "4.5",
    prompt: "If you configure `logging trap warnings` on a Cisco router, which Syslog severity levels will be forwarded to the Syslog server?",
    options: [
      { id: "A", text: "Only level 4 (Warnings)", why: "False! Syslog trap level configures the specified level AND ALL MORE SEVERE (numerically LOWER) levels." },
      { id: "B", text: "Levels 0 through 4 (Emergencies, Alerts, Critical, Errors, Warnings)", why: "Correct! Setting `warnings` (level 4) forwards severity levels 0, 1, 2, 3, and 4—dropping less severe levels 5 (Notifications), 6 (Informational), and 7 (Debugging)." },
      { id: "C", text: "Levels 4 through 7 (Warnings, Notifications, Informational, Debugging)", why: "Backwards! Numerically LOWER numbers (0–3) are MORE severe than 4." },
      { id: "D", text: "All levels 0 through 7", why: "Level 7 (`debugging`) forwards all levels 0–7." }
    ],
    correct: ["B"],
    explanation: "Syslog severity levels (UDP 514): 0=Emergencies, 1=Alerts, 2=Critical, 3=Errors, 4=Warnings, 5=Notifications, 6=Informational, 7=Debugging.",
    tip: "Classic CCNA mnemonic (0→7): **E**very **A**wesome **C**isco **E**ngineer **W**ill **N**eed **I**cecream **D**aily!"
  },
  {
    id: "D4-07",
    domain: "d4",
    subtopic: "SNMP",
    difficulty: "medium",
    type: "single",
    objective: "4.4",
    prompt: "Which SNMP version is strongly recommended for enterprise production networks because it provides both message authentication AND AES/DES encryption?",
    options: [
      { id: "A", text: "SNMPv1", why: "SNMPv1 sends plain-text community strings with zero encryption or integrity checks." },
      { id: "B", text: "SNMPv2c", why: "SNMPv2c improves performance (`GetBulk`) but STILL transmits community strings in unencrypted clear text." },
      { id: "C", text: "SNMPv3 (`authPriv`)", why: "Correct! SNMPv3 introduces username-based security with `authNoPriv` (authentication only) and `authPriv` (authentication + encryption via SHA/MD5 and AES)." },
      { id: "D", text: "SNMPv0", why: "There is no SNMPv0 standard." }
    ],
    correct: ["C"],
    explanation: "SNMP uses UDP port 161 for polling (Get/Set) and UDP port 162 for asynchronous agent-to-NMS Traps/Informs. Always prefer SNMPv3 `authPriv` for security.",
    tip: "SNMPv3 modes: `noAuthNoPriv` (none), `authNoPriv` (HMAC auth), `authPriv` (HMAC auth + AES encryption)."
  },
  {
    id: "D4-08",
    domain: "d4",
    subtopic: "SSH & Remote Access",
    difficulty: "medium",
    type: "multi",
    objective: "4.8",
    prompt: "Which THREE configuration steps are REQUIRED to enable SSH version 2 access on a Cisco IOS router? (Choose three.)",
    options: [
      { id: "A", text: "Configure a non-default hostname and IP domain name (`ip domain-name example.com`)", why: "Correct! IOS refuses to generate RSA crypto keys if the router still has the default hostname `Router` or lacks a domain name." },
      { id: "B", text: "Generate RSA key pairs (`crypto key generate rsa`)", why: "Correct! RSA keys (1024-bit or 2048-bit recommended) are mandatory for SSH encryption and server authentication." },
      { id: "C", text: "Enable `transport input ssh` and `login local` (or AAA) on `line vty 0 4`", why: "Correct! VTY lines must permit SSH and authenticate against a local user database (`username admin secret ...`) or AAA server." },
      { id: "D", text: "Enable `ip http secure-server`", why: "That turns on HTTPS web management, not SSH (TCP port 22)." },
      { id: "E", text: "Disable `service password-encryption`", why: "Incorrect and insecure! SSH works completely fine with encrypted passwords." }
    ],
    correct: ["A", "B", "C"],
    explanation: "Full SSH checklist: 1) `hostname R1` + `ip domain-name corp.local`, 2) `username admin secret StrongPass`, 3) `crypto key generate rsa modulus 2048`, 4) `ip ssh version 2`, 5) `line vty 0 4` → `login local` + `transport input ssh`.",
    tip: "Remember: Never leave `transport input telnet` enabled on production devices—Telnet (TCP 23) sends passwords in plain text!"
  },
  {
    id: "D4-09",
    domain: "d4",
    subtopic: "QoS",
    difficulty: "medium",
    type: "single",
    objective: "4.7",
    prompt: "In Quality of Service (QoS), which Layer 3 DSCP Per-Hop Behavior (PHB) marking is specifically standardized for **interactive real-time VoIP voice media (RTP)** traffic?",
    options: [
      { id: "A", text: "Best Effort (DSCP 0)", why: "Best Effort gets no preferential treatment; voice traffic suffers jitter and drops under congestion." },
      { id: "B", text: "EF — Expedited Forwarding (DSCP 46)", why: "Correct! EF (DSCP 46) marks real-time voice packets for strict Low-Latency Queuing (LLQ) priority treatment to keep latency < 150 ms and jitter < 30 ms." },
      { id: "C", text: "AF11 — Assured Forwarding (DSCP 10)", why: "AF11 is commonly used for lower-priority transactional data, not real-time voice." },
      { id: "D", text: "CS3 — Class Selector 3 (DSCP 24)", why: "CS3 (or AF31) is typically used for voice *signaling* (SIP/SCCP), whereas EF (46) is for voice *media* (RTP)." }
    ],
    correct: ["B"],
    explanation: "QoS VoIP markings: Layer 2 CoS = 5 (inside 802.1Q tag), Layer 3 DSCP = EF (46) for voice media; CS3 (24) / AF31 (26) for call signaling. Voice is placed in a strict Priority Queue (LLQ) with bandwidth policing to prevent starving other queues.",
    tip: "Voice QoS targets: One-way delay ≤ 150 ms, Jitter ≤ 30 ms, Packet loss ≤ 1%. DSCP EF = 46, CoS = 5!"
  },
  {
    id: "D4-10",
    domain: "d4",
    subtopic: "TFTP & FTP",
    difficulty: "easy",
    type: "single",
    objective: "4.9",
    prompt: "Which file transfer protocol uses UDP port 69 and provides lightweight, unauthenticated transfers commonly used in labs to back up Cisco IOS images?",
    options: [
      { id: "A", text: "FTP", why: "FTP uses TCP ports 20 (data) and 21 (control) with username/password authentication." },
      { id: "B", text: "TFTP", why: "Correct! Trivial File Transfer Protocol (TFTP) runs over UDP 69 with no login prompt, minimal overhead, and stop-and-wait acknowledgments." },
      { id: "C", text: "SCP", why: "SCP encrypts file transfers over SSH (TCP port 22)." },
      { id: "D", text: "SFTP", why: "SFTP runs securely inside SSH on TCP port 22." }
    ],
    correct: ["B"],
    explanation: "TFTP (UDP 69) is simple and unencrypted—avoid over untrusted networks. FTP uses TCP 20/21 (unencrypted). SCP/SFTP run securely over SSH (TCP 22).",
    tip: "Remember: TFTP = Trivial = UDP 69 (no auth). FTP = TCP 20/21. SCP/SFTP = TCP 22 (encrypted)."
  },
  {
    id: "D4-11",
    domain: "d4",
    subtopic: "QoS",
    difficulty: "hard",
    type: "single",
    objective: "4.7",
    prompt: "What is the primary operational difference between **traffic policing** and **traffic shaping** in QoS?",
    options: [
      { id: "A", text: "Policing drops or re-marks excess traffic immediately; shaping buffers excess traffic and delays it to smooth bursts", why: "Correct! Policing enforces a hard ceiling (typically inbound or on ISP edges) causing drops/re-marking (which triggers TCP sawtooth retransmits). Shaping queues excess packets (typically outbound) to smooth traffic within the committed rate." },
      { id: "B", text: "Shaping drops excess packets immediately; policing buffers them in memory", why: "Completely backwards!" },
      { id: "C", text: "Policing works only on Layer 2 switches; shaping works only on firewalls", why: "Both features are supported on enterprise routers and many switches/firewalls." },
      { id: "D", text: "Shaping increases link speed above physical bandwidth", why: "Neither shaping nor policing can exceed the physical interface bitrate." }
    ],
    correct: ["A"],
    explanation: "Policing = Drop/Re-mark (no buffer, flat sharp cut, inbound or outbound). Shaping = Buffer/Delay (adds latency, smooths bursts, outbound only).",
    tip: "Think: **P**olice give tickets (drop/mark). **S**hape smooths clay (buffers outbound bursts)."
  },
  {
    id: "D4-12",
    domain: "d4",
    subtopic: "NAT & PAT",
    difficulty: "easy",
    type: "cli",
    objective: "4.1",
    prompt: "CLI / Written Answer: Enter the Cisco IOS privileged EXEC command to view the live NAT/PAT translation table showing Inside Local, Inside Global, Outside Local, and Outside Global addresses.",
    exhibit: "R1# ?",
    acceptedAnswers: ["show ip nat translations", "sh ip nat tr", "sh ip nat translations", "show ip nat trans"],
    placeholder: "Type the IOS show command",
    hint: "Starts with `show ip nat ...`",
    explanation: "`show ip nat translations` lists every active static and dynamic/PAT mapping (including protocol and port numbers). Use `show ip nat statistics` to view hit/miss counters and pool utilization.",
    wrongExamples: [
      { answer: "show ip nat statistics", why: "Shows summary counters, interfaces, and pool usage—NOT individual IP translation entries." },
      { answer: "clear ip nat translation *", why: "Clears all dynamic NAT entries instead of viewing them." },
      { answer: "show arp", why: "Displays Layer 3 IP-to-MAC mappings, not NAT translations." }
    ],
    tip: "Translations table = `show ip nat translations`. Counters & inside/outside interfaces = `show ip nat statistics`."
  }
]);
