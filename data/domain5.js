window.CCNA_QUESTIONS = (window.CCNA_QUESTIONS || []).concat([
  {
    id: "D5-01",
    domain: "d5",
    subtopic: "ACLs (Access Control Lists)",
    difficulty: "medium",
    type: "single",
    objective: "5.6",
    prompt: "What are the Cisco best-practice placement rules for **Standard** IPv4 ACLs vs. **Extended** IPv4 ACLs?",
    options: [
      { id: "A", text: "Standard: Closest to Source | Extended: Closest to Destination", why: "Completely backwards! Placing a Standard ACL near the source blocks that source IP from reaching ALL destinations, even legitimate ones." },
      { id: "B", text: "Standard: Closest to Destination | Extended: Closest to Source", why: "Correct! Standard ACLs (1–99, 1300–1999) match ONLY source IP, so place them closest to the destination to avoid unintended blocking. Extended ACLs (100–199, 2000–2699) match source, destination, protocol, and port, so place them closest to the source to drop unwanted traffic early." },
      { id: "C", text: "Both should always be placed closest to the Destination", why: "Placing an Extended ACL at the destination wastes bandwidth carrying dropped packets across the entire network." },
      { id: "D", text: "Both should always be placed outbound on the ISP interface", why: "Internal East-West policy enforcement wouldn't even hit the ISP interface." }
    ],
    correct: ["B"],
    explanation: "Standard ACLs = Source IP only → Closest to **Destination**. Extended ACLs = Src IP + Dst IP + Protocol + Port → Closest to **Source**. Every ACL ends with an invisible **implicit `deny any`**!",
    tip: "CCNA classic: **S**tandard = **D**estination; **E**xtended = **S**ource."
  },
  {
    id: "D5-02",
    domain: "d5",
    subtopic: "ACLs (Access Control Lists)",
    difficulty: "hard",
    type: "single",
    objective: "5.6",
    prompt: "An engineer creates the following ACL and applies it **inbound** on `Gi0/0`. What happens to HTTP (TCP 80) traffic from `10.1.1.10` to `192.168.50.5`?",
    exhibit: "access-list 101 deny tcp host 10.1.1.10 any eq 443\naccess-list 101 permit ip 10.1.2.0 0.0.0.255 any",
    options: [
      { id: "A", text: "Permitted, because only port 443 was denied", why: "Major exam trap! You forgot the invisible **implicit deny any any** at the end of EVERY Cisco ACL!" },
      { id: "B", text: "Denied, because it does not match any permit statement and hits the implicit `deny ip any any` at the end", why: "Correct! Line 1 checks TCP 443 (no match). Line 2 checks source 10.1.2.0/24 (no match). Therefore the packet hits the hidden implicit `deny ip any any` and is DROPPED." },
      { id: "C", text: "Permitted, because extended ACLs default to permit at the end", why: "False! All Cisco ACLs (standard, extended, named, IPv4, IPv6) end with an implicit DENY." },
      { id: "D", text: "Dropped only if going outbound", why: "The ACL runs top-to-bottom on inbound packets just the same." }
    ],
    correct: ["B"],
    explanation: "Cisco ACLs are evaluated strictly top-down (first match wins). If a packet matches ZERO ACEs (Access Control Entries), it hits the hidden implicit `deny any any` and is silently discarded.",
    tip: "An ACL containing ONLY `deny` statements blocks 100% of ALL traffic unless you add `permit ip any any` at the end!"
  },
  {
    id: "D5-03",
    domain: "d5",
    subtopic: "ACLs (Access Control Lists)",
    difficulty: "medium",
    type: "cli",
    objective: "5.6",
    prompt: "CLI / Written Answer: Write a single numbered **Extended** ACL line (using number `100`) that permits SSH traffic from host `10.0.10.5` to any destination IP.",
    exhibit: "R1(config)# ?",
    acceptedAnswers: [
      "access-list 100 permit tcp host 10.0.10.5 any eq 22",
      "access-list 100 permit tcp host 10.0.10.5 any eq ssh"
    ],
    placeholder: "access-list 100 permit ...",
    hint: "SSH uses TCP port 22. Use `host 10.0.10.5`, `any`, and `eq 22` (or `eq ssh`).",
    explanation: "Extended ACL syntax: `access-list <100-199> permit|deny <proto> <src> <dst> [eq <port>]`. SSH runs over TCP port 22.",
    wrongExamples: [
      { answer: "access-list 100 permit udp host 10.0.10.5 any eq 22", why: "SSH uses **TCP** port 22, NOT UDP!" },
      { answer: "access-list 10 permit tcp host 10.0.10.5 any eq 22", why: "ACL number `10` is a **Standard** ACL (1–99), which cannot match protocols or ports!" },
      { answer: "access-list 100 permit tcp host 10.0.10.5 any eq 23", why: "Port 23 is Telnet, not SSH (22)." }
    ],
    tip: "Standard numbers = 1–99, 1300–1999. Extended numbers = 100–199, 2000–2699."
  },
  {
    id: "D5-04",
    domain: "d5",
    subtopic: "AAA (TACACS+ vs RADIUS)",
    difficulty: "medium",
    type: "single",
    objective: "5.5",
    prompt: "Which key security advantage makes **TACACS+** preferred over **RADIUS** for Cisco network device administrator login (CLI command authorization)?",
    options: [
      { id: "A", text: "TACACS+ uses UDP 1812/1813 and encrypts only the password", why: "That describes RADIUS, NOT TACACS+!" },
      { id: "B", text: "TACACS+ uses TCP 49, encrypts the ENTIRE packet payload, and separates Authentication, Authorization, and Accounting (allowing per-command authorization)", why: "Correct! TACACS+ encrypts the entire body (not just the password) over TCP 49 and cleanly separates AAA so admins can restrict specific CLI commands (e.g., allow `show` only)." },
      { id: "C", text: "TACACS+ is an open IETF standard designed primarily for Wi-Fi 802.1X", why: "RADIUS is the open IETF standard commonly used for Wi-Fi 802.1X / user network access." },
      { id: "D", text: "TACACS+ requires no shared secret key", why: "Both TACACS+ and RADIUS require a configured shared secret key between the client and server." }
    ],
    correct: ["B"],
    explanation: "TACACS+ (Cisco, TCP 49): Full-packet encryption, separates A-A-A, granular per-command CLI authorization → Device Admin. RADIUS (Open standard, UDP 1812/1813): Encrypts password only, combines AuthN + AuthZ → Network Access (802.1X/VPN/Wi-Fi).",
    tip: "Remember: **T**ACACS+ = **T**CP 49, **T**otal encryption, **T**yping CLI commands! **R**ADIUS = UDP 1812/1813, Password only, Wi-Fi/User access."
  },
  {
    id: "D5-05",
    domain: "d5",
    subtopic: "Layer 2 Security",
    difficulty: "medium",
    type: "single",
    objective: "5.7",
    prompt: "Which Layer 2 security feature protects against rogue DHCP servers by designating uplink ports toward legitimate servers as **trusted** and dropping DHCP Offer/ACK packets arriving on **untrusted** user ports?",
    options: [
      { id: "A", text: "Port Security", why: "Port Security limits learned MAC addresses per port; it does not inspect DHCP message types (Offer/ACK)." },
      { id: "B", text: "DHCP Snooping", why: "Correct! DHCP Snooping builds a trusted binding database (IP + MAC + VLAN + Port) and drops rogue DHCP server replies (`DHCPOFFER`, `DHCPACK`, `DHCPNAK`) on untrusted access ports." },
      { id: "C", text: "BPDU Guard", why: "BPDU Guard stops rogue switches sending STP BPDUs—not rogue DHCP servers." },
      { id: "D", text: "Dynamic ARP Inspection (DAI)", why: "DAI prevents ARP spoofing/poisoning using the DHCP Snooping binding table as its source of truth." }
    ],
    correct: ["B"],
    explanation: "DHCP Snooping protects against rogue DHCP servers and DHCP starvation attacks, AND populates the binding database required by **DAI** (Dynamic ARP Inspection) and **IP Source Guard**!",
    tip: "All switch ports default to **untrusted** when DHCP Snooping is enabled—remember to run `ip dhcp snooping trust` on the port toward the real DHCP server/router!"
  },
  {
    id: "D5-06",
    domain: "d5",
    subtopic: "Layer 2 Security",
    difficulty: "medium",
    type: "single",
    objective: "5.7",
    prompt: "Dynamic ARP Inspection (DAI) mitigates ARP spoofing/man-in-the-middle attacks on a switch. Which switch feature must be enabled and populated FIRST for DAI to validate DHCP client ARP packets?",
    options: [
      { id: "A", text: "DHCP Snooping", why: "Correct! DAI validates incoming ARP IP-to-MAC mappings against the DHCP Snooping binding table (plus optional static ARP ACLs for static-IP hosts)." },
      { id: "B", text: "802.1X Port Authentication", why: "802.1X authenticates users/devices onto the port, but does not maintain an IP-to-MAC table for DAI." },
      { id: "C", text: "PortFast", why: "PortFast accelerates STP convergence on access ports; it has no relationship to ARP validation." },
      { id: "D", text: "Storm Control", why: "Storm Control throttles broadcast/multicast/unknown unicast PPS rates, not spoofed ARP replies." }
    ],
    correct: ["A"],
    explanation: "Defense chain: 1) Enable **DHCP Snooping** (builds the IP–MAC–VLAN–Port binding database). 2) Enable **DAI** (`ip arp inspection vlan <id>`) and trust uplinks (`ip arp inspection trust`).",
    tip: "DAI relies on DHCP Snooping! Static servers without DHCP need manual ARP ACL entries."
  },
  {
    id: "D5-07",
    domain: "d5",
    subtopic: "Layer 2 Security",
    difficulty: "medium",
    type: "single",
    objective: "5.7",
    prompt: "What happens when a switch port configured with **Port Security** in its **default violation mode** receives a frame from a new unauthorized MAC address exceeding `maximum`?",
    options: [
      { id: "A", text: "Drops the frame silently without logging (`protect`)", why: "`protect` is NOT the default violation mode; it must be explicitly configured." },
      { id: "B", text: "Drops the frame, increments the violation counter, and sends a Syslog/SNMP alert (`restrict`)", why: "`restrict` must be explicitly configured; it keeps the port up." },
      { id: "C", text: "Shuts the port down immediately into the `err-disabled` state and sends an alert (`shutdown`)", why: "Correct! The default Port Security violation mode is `shutdown`, which puts the interface in `err-disabled` until manually recovered (`shutdown` / `no shutdown`) or errdisable-recovery." },
      { id: "D", text: "Flushes the existing MAC table and accepts the new device", why: "That would completely defeat Port Security!" }
    ],
    correct: ["C"],
    explanation: "Port Security violation modes: 1) `protect` (drop only, no counter/log), 2) `restrict` (drop + counter + Syslog/SNMP trap, port stays up), 3) `shutdown` (DEFAULT: err-disable port + counter + Syslog/SNMP trap).",
    tip: "Notice `switchport port-security` ONLY works on static `access` or `trunk` ports—never on `dynamic auto`/`desirable` ports!"
  },
  {
    id: "D5-08",
    domain: "d5",
    subtopic: "Wireless Security",
    difficulty: "easy",
    type: "single",
    objective: "5.9",
    prompt: "Which wireless security standard replaced TKIP/AES-CCMP with Simultaneous Authentication of Equals (SAE) to protect Personal networks against offline dictionary attacks?",
    options: [
      { id: "A", text: "WEP", why: "WEP is severely broken (weak RC4 static keys) and crackable in minutes." },
      { id: "B", text: "WPA (TKIP)", why: "Legacy WPA/TKIP is deprecated and vulnerable." },
      { id: "C", text: "WPA2-Personal (PSK)", why: "WPA2-Personal uses a 4-way handshake vulnerable to offline brute-force/dictionary attacks if captured." },
      { id: "D", text: "WPA3-Personal (SAE)", why: "Correct! WPA3 introduces Simultaneous Authentication of Equals (SAE / Dragonfly handshake), providing forward secrecy and blocking offline dictionary attacks even with weak passphrases." }
    ],
    correct: ["D"],
    explanation: "Wi-Fi security evolution: WEP (broken) → WPA (TKIP, deprecated) → WPA2 (AES-CCMP, PSK or 802.1X) → WPA3 (SAE for Personal, 192-bit CNSA suite option for Enterprise, Protected Management Frames mandatory!).",
    tip: "WPA3-Personal = **SAE** (Dragonfly). WPA3 also mandates **PMF** (Protected Management Frames, 802.11w) to stop deauthentication attacks!"
  },
  {
    id: "D5-09",
    domain: "d5",
    subtopic: "Security Concepts",
    difficulty: "easy",
    type: "single",
    objective: "5.1",
    prompt: "An attacker launches a volumetric Distributed Denial of Service (DDoS) attack that takes a company's e-commerce website completely offline for 6 hours. Which pillar of the CIA triad is directly impacted?",
    options: [
      { id: "A", text: "Confidentiality", why: "Confidentiality prevents unauthorized disclosure/reading of private data (e.g., encryption)." },
      { id: "B", text: "Integrity", why: "Integrity ensures data is not altered or tampered with in transit or at rest (e.g., hashing/HMAC)." },
      { id: "C", text: "Availability", why: "Correct! Availability guarantees legitimate users can access systems and resources when needed—DDoS attacks directly attack availability." },
      { id: "D", text: "Non-repudiation", why: "Non-repudiation proves a sender cannot deny performing an action (digital signatures)." }
    ],
    correct: ["C"],
    explanation: "CIA Triad: **C**onfidentiality (encryption/ACLs), **I**ntegrity (SHA-256/HMAC), **A**vailability (redundancy/DDoS protection/UPS).",
    tip: "Eavesdropping = Confidentiality. Tampering = Integrity. DDoS/Outage = Availability."
  },
  {
    id: "D5-10",
    domain: "d5",
    subtopic: "Security Concepts",
    difficulty: "easy",
    type: "single",
    objective: "5.1",
    prompt: "A threat actor sends a fake email pretending to be the company's CFO specifically targeting the Payroll Director to approve an urgent wire transfer. What attack is this?",
    options: [
      { id: "A", text: "SQL Injection", why: "SQL Injection injects malicious database queries into poorly sanitized web app inputs." },
      { id: "B", text: "Spear Phishing / Business Email Compromise (BEC)", why: "Correct! Unlike mass phishing, spear phishing (or whaling when targeting executives) uses tailored social engineering aimed at a specific high-value individual." },
      { id: "C", text: "ARP Poisoning", why: "ARP Poisoning is a Layer 2 LAN spoofing attack, not an email fraud campaign." },
      { id: "D", text: "Buffer Overflow", why: "Buffer overflow overwrites adjacent memory in vulnerable software binaries." }
    ],
    correct: ["B"],
    explanation: "Phishing = broad mass email. Spear phishing = targeted email to a specific person/department. Whaling = targeting C-suite executives. Vishing = voice/phone. Smishing = SMS.",
    tip: "User security awareness training is the strongest defense against social engineering!"
  },
  {
    id: "D5-11",
    domain: "d5",
    subtopic: "Password & Device Hardening",
    difficulty: "easy",
    type: "single",
    objective: "5.3",
    prompt: "When both `enable password Cisco` and `enable secret Str0ng!` are configured on the same Cisco router, which one is required to enter privileged EXEC mode (`enable`)?",
    options: [
      { id: "A", text: "`Cisco` (enable password)", why: "`enable password` is deprecated and stored in weak Type 7 (or clear text) — IOS ignores it whenever `enable secret` is present." },
      { id: "B", text: "`Str0ng!` (enable secret)", why: "Correct! `enable secret` ALWAYS overrides `enable password` and stores the credential as a strong one-way cryptographic hash (Type 5 MD5, Type 8 PBKDF2-SHA256, or Type 9 scrypt)." },
      { id: "C", text: "Either password works", why: "IOS strictly enforces only `enable secret` when both are configured." },
      { id: "D", text: "Neither; the console prompts for both sequentially", why: "False—only a single prompt appears." }
    ],
    correct: ["B"],
    explanation: "Password encryption types on Cisco IOS: Type 0 = plain text, Type 7 = weak reversible Vigenère cipher (`service password-encryption`), Type 5 = MD5, Type 8 = PBKDF2-SHA256, Type 9 = scrypt (strongest).",
    tip: "Never confuse `service password-encryption` (weak reversible Type 7) with `enable secret` (strong one-way hash Type 5/8/9)!"
  },
  {
    id: "D5-12",
    domain: "d5",
    subtopic: "VPNs",
    difficulty: "medium",
    type: "single",
    objective: "5.4",
    prompt: "An enterprise wants to connect two branch offices continuously over the public Internet so all LAN-to-LAN subnets communicate securely without individual end-users needing VPN client software. Which VPN type fits best?",
    options: [
      { id: "A", text: "Remote-access SSL/TLS VPN (AnyConnect)", why: "Remote-access VPNs require VPN client software on individual laptops/phones for mobile workers." },
      { id: "B", text: "Site-to-Site IPsec VPN", why: "Correct! Site-to-Site IPsec VPN terminates directly on the branch/HQ routers or firewalls, transparently encrypting all inter-office traffic across the Internet with zero client software needed." },
      { id: "C", text: "Plain GRE tunnel without IPsec", why: "Standard GRE encapsulates traffic (allowing multicast/OSPF) but provides NO encryption at all!" },
      { id: "D", text: "Telnet reverse shell", why: "Telnet is completely unencrypted and unsuitable for WAN connectivity." }
    ],
    correct: ["B"],
    explanation: "Site-to-Site IPsec VPN = router/firewall-to-router/firewall always-on encrypted tunnel. Remote-Access VPN = individual teleworker device with client software (e.g., Cisco Secure Client / AnyConnect).",
    tip: "Need OSPF/multicast across an encrypted WAN? Use **GRE over IPsec** (GRE encapsulates multicast, IPsec encrypts GRE)."
  },
  {
    id: "D5-13",
    domain: "d5",
    subtopic: "Layer 2 Security",
    difficulty: "medium",
    type: "cli",
    objective: "5.7",
    prompt: "CLI / Written Answer: Inside interface configuration mode, enter the command to make Port Security dynamically learn connected MAC addresses and automatically save them into the running configuration.",
    exhibit: "SW1(config-if)# switchport port-security\nSW1(config-if)# switchport port-security maximum 2\nSW1(config-if)# ?",
    acceptedAnswers: ["switchport port-security mac-address sticky", "sw port-security mac-address sticky"],
    placeholder: "switchport port-security ...",
    hint: "Uses the `sticky` keyword!",
    explanation: "`switchport port-security mac-address sticky` converts dynamically learned MAC addresses into sticky secure MACs stored in `running-config` (remember to run `copy running-config startup-config` to survive a reload!).",
    wrongExamples: [
      { answer: "switchport port-security violation restrict", why: "Changes the violation action rather than enabling sticky MAC learning." },
      { answer: "switchport port-security maximum 2", why: "Sets the max allowed MAC count, not sticky learning." },
      { answer: "spanning-tree portfast", why: "Accelerates STP transition; unrelated to Port Security." }
    ],
    tip: "Sticky MACs persist across reboots ONLY after you save `running-config` to `startup-config` (`write mem`)!"
  },
  {
    id: "D5-14",
    domain: "d5",
    subtopic: "Security Concepts",
    difficulty: "medium",
    type: "multi",
    objective: "5.2",
    prompt: "Which TWO options represent true **Multi-Factor Authentication (MFA)** because they combine two DIFFERENT authentication factors? (Choose two.)",
    options: [
      { id: "A", text: "A password AND a PIN number", why: "Incorrect! Both a password and a PIN are 'something you know'—that is two-step, NOT multi-factor." },
      { id: "B", text: "A password AND a fingerprint scan", why: "Correct! Password ('something you know') + fingerprint ('something you are') = true 2FA/MFA." },
      { id: "C", text: "A smart card badge AND a 6-digit TOTP authenticator app code", why: "Wait—both smart card and smartphone app are physical possession tokens ('something you have'), so this is NOT two distinct factors!" },
      { id: "D", text: "A hardware security key (YubiKey) AND a passphrase", why: "Correct! YubiKey ('something you have') + passphrase ('something you know') = true 2FA/MFA." },
      { id: "E", text: "A mother's maiden name AND first pet's name", why: "Incorrect! Security questions are both 'something you know' (and weak knowledge factors)." }
    ],
    correct: ["B", "D"],
    explanation: "Authentication factors: 1) Something you **know** (password/PIN), 2) Something you **have** (smart card/YubiKey/TOTP token), 3) Something you **are** (fingerprint/retina/FaceID). True MFA requires at least TWO **different** categories.",
    tip: "Exam trap: Two passwords = 1 factor. Smartcard + Phone OTP = 1 factor (both 'have'). Password + YubiKey = 2 factors!"
  },
  {
    id: "D5-15",
    domain: "d5",
    subtopic: "Layer 2 Security",
    difficulty: "easy",
    type: "single",
    objective: "5.7",
    prompt: "What is the security risk of leaving unused switch ports active in the default VLAN 1?",
    options: [
      { id: "A", text: "VLAN 1 prevents SSH from working on the management SVI", why: "SSH works regardless of unused ports." },
      { id: "B", text: "Anyone with physical access can plug in a laptop or rogue switch and gain immediate Layer 2 access to the network", why: "Correct! Best practice is to shut down unused ports (`shutdown`), configure them as `switchport mode access`, and assign them to an unused blackhole/parking VLAN (e.g., VLAN 999)." },
      { id: "C", text: "Unused ports automatically become trunks to external ISPs", why: "Unused ports without links don't negotiate trunks, though leaving `dynamic auto`/`desirable` creates risk if a rogue switch plugs in." },
      { id: "D", text: "VLAN 1 consumes 50% of switch CPU capacity", why: "VLAN 1 causes negligible CPU overhead." }
    ],
    correct: ["B"],
    explanation: "Switchport hardening basics: 1) `shutdown` unused ports, 2) Move unused ports to a dead parking VLAN (never VLAN 1), 3) Force `switchport mode access` and disable DTP (`switchport nonegotiate`).",
    tip: "Never use VLAN 1 for user data, unused ports, or trunk native VLANs in production!"
  },
  {
    id: "D5-16",
    domain: "d5",
    subtopic: "ACLs (Access Control Lists)",
    difficulty: "easy",
    type: "single",
    objective: "5.6",
    prompt: "Which wildcard mask matches a single exact host IP address (equivalent to the `host` keyword) in an IPv4 ACL?",
    options: [
      { id: "A", text: "0.0.0.0", why: "Correct! A wildcard bit of `0` means 'must match exactly'. So `0.0.0.0` requires all 32 bits to match—identical to using `host <IP>`." },
      { id: "B", text: "255.255.255.255", why: "A wildcard bit of `1` means 'don't care / ignore'. `0.0.0.0 255.255.255.255` matches EVERY IP address (`any`)." },
      { id: "C", text: "0.0.0.255", why: "`0.0.0.255` matches an entire `/24` subnet (256 addresses), not a single host." },
      { id: "D", text: "255.255.255.0", why: "That is a `/24` subnet mask, not a host wildcard mask." }
    ],
    correct: ["A"],
    explanation: "In wildcard masks: `0` = check/match this bit, `1` = ignore this bit. So `0.0.0.0` = `host` (match every bit), `255.255.255.255` = `any` (ignore every bit).",
    tip: "ACL shorthand: `host 10.1.1.1` = `10.1.1.1 0.0.0.0`. `any` = `0.0.0.0 255.255.255.255`."
  }
]);
