/* =========================================================================
 * CCNA 200-301 v1.1 — A-to-Z Cisco Exam-Pattern Mastery Pack (36 Questions)
 * Targets REAL Cisco exam formats: v1.1 topics (AI/ML, Terraform, Cloud,
 * Wi-Fi 6), multi-line config debugging, show-command exhibits, /17-/23
 * subnetting, IPv6 SLAAC/DHCPv6 flags, NETCONF/RESTCONF/YANG, PoE, DNS,
 * STP tiebreakers, and classic Pearson VUE traps.
 * ========================================================================= */
window.CCNA_QUESTIONS = (window.CCNA_QUESTIONS || []).concat([
  // --- DOMAIN 1: v1.1 PoE, 3rd-Octet Subnetting, Cloud, Wireless, Cable Types ---
  {
    id: "EM-01",
    domain: "d1",
    subtopic: "Physical & Cabling",
    difficulty: "medium",
    type: "single",
    objective: "1.3",
    prompt: "A campus needs to power new Wi-Fi 6E access points and PTZ security cameras that require **up to 25 W per port** over Cat6 cabling. What is the **minimum** IEEE PoE standard required?",
    options: [
      { id: "A", text: "IEEE 802.3af (PoE — 15.4 W max PSE)", why: "Too low! 802.3af supplies up to 15.4 W at the switch port (~12.95 W at the powered device) — not enough for 25 W devices." },
      { id: "B", text: "IEEE 802.3at (PoE+ — 30 W max PSE)", why: "Correct! PoE+ (802.3at) delivers up to 30 W from the switch port (~25.5 W usable at the device), meeting the 25 W requirement." },
      { id: "C", text: "IEEE 802.3ad (LACP)", why: "802.3ad defines Link Aggregation (EtherChannel), not Power over Ethernet." },
      { id: "D", text: "IEEE 802.1X", why: "802.1X is port-based authentication security, unrelated to electrical power delivery." }
    ],
    correct: ["B"],
    explanation: "PoE standards: **802.3af** (PoE) = 15.4 W PSE / 12.95 W PD; **802.3at** (PoE+) = 30 W PSE / 25.5 W PD; **802.3bt** (4PPoE/UPOE) = 60 W (Type 3) or 90 W (Type 4).",
    tip: "Remember PoE ladder: **af** = 15.4 W, **at** = 30 W (+), **bt** = 60/90 W (Type 3/4)!"
  },
  {
    id: "EM-02",
    domain: "d1",
    subtopic: "IPv4 Subnetting",
    difficulty: "hard",
    type: "single",
    objective: "1.6",
    prompt: "Classic Cisco 3rd-octet subnet question: What is the **broadcast address** of the subnet containing host `10.14.19.200/22`?",
    exhibit: "IP Address : 10.14.19.200\nPrefix     : /22 (255.255.252.0)",
    options: [
      { id: "A", text: "10.14.19.255", why: "Correct! For `/22` (255.255.252.0), block size in the 3rd octet is 256 − 252 = 4. Subnets are `.0`, `.4`, `.8`, `.12`, **`.16`**, **`.20`**. So `10.14.19.200` falls inside `10.14.16.0` – `10.14.19.255`, making `10.14.19.255` the exact broadcast address!" },
      { id: "B", text: "10.14.20.0", why: "`10.14.20.0` is the Network ID of the NEXT `/22` subnet — subtract 1 to get the broadcast address (`10.14.19.255`)." },
      { id: "C", text: "10.14.19.254", why: "`10.14.19.254` is the LAST usable host IP (Broadcast − 1), not the broadcast address." },
      { id: "D", text: "10.14.16.0", why: "`10.14.16.0` is the NETWORK ID (first IP) of this `/22` subnet, not the broadcast address." }
    ],
    correct: ["A"],
    explanation: "For `/22` (255.255.252.0), block size in the 3rd octet = 256 − 252 = **4**. Multiples of 4: 0, 4, 8, 12, **16**, **20**. So `10.14.19.200` sits inside **`10.14.16.0` – `10.14.19.255`**! Next subnet is `10.14.20.0`, minus 1 = **`10.14.19.255`**.",
    tip: "Always find the interesting octet (where mask is neither 255 nor 0), compute block size `256 − mask`, and fill trailing octets with `.255`!"
  },
  {
    id: "EM-03",
    domain: "d1",
    subtopic: "IPv4 Subnetting",
    difficulty: "hard",
    type: "single",
    objective: "1.6",
    prompt: "Which IPv4 address is the **network ID** of host `172.20.133.42/21`?",
    exhibit: "IP Address : 172.20.133.42\nMask       : /21 (255.255.248.0)\n3rd Octet Block Size : 256 - 248 = 8",
    options: [
      { id: "A", text: "172.20.128.0", why: "Correct! Multiples of 8 in the 3rd octet: 120, **128**, 136. Since 133 sits between 128 and 135, the network ID is **172.20.128.0** (range 128.0 – 135.255)." },
      { id: "B", text: "172.20.132.0", why: "132 is a multiple of 4 (which would be `/22`), NOT a multiple of 8 (`/21`)." },
      { id: "C", text: "172.20.133.0", why: "172.20.133.0 assumes a `/24` mask instead of `/21`." },
      { id: "D", text: "172.20.136.0", why: "172.20.136.0 is the NEXT `/21` subnet ID (too high)." }
    ],
    correct: ["A"],
    explanation: "For `/21` (255.255.248.0), block size = 8 in the 3rd octet. 16 × 8 = 128, 17 × 8 = 136. Thus `172.20.133.42` belongs to `172.20.128.0/21` (broadcast `172.20.135.255`).",
    tip: "3rd-octet masks cheat sheet: /23=2, /22=4, /21=8, /20=16, /19=32, /18=64, /17=128."
  },
  {
    id: "EM-04",
    domain: "d1",
    subtopic: "Virtualization & Cloud",
    difficulty: "easy",
    type: "single",
    objective: "1.12",
    prompt: "Under the **Cloud Shared Responsibility Model**, which cloud service model leaves the customer responsible for managing the **guest Operating System, patches, and application runtime**, while the provider manages physical servers and the hypervisor?",
    options: [
      { id: "A", text: "IaaS (Infrastructure as a Service — e.g., AWS EC2)", why: "Correct! In IaaS, the cloud vendor owns physical hardware, power, networking, and virtualization, while the customer installs, patches, and secures the guest OS and apps." },
      { id: "B", text: "PaaS (Platform as a Service)", why: "In PaaS, the vendor manages the OS and runtime too; the customer focuses mainly on application code and data." },
      { id: "C", text: "SaaS (Software as a Service — e.g., Microsoft 365)", why: "In SaaS, the vendor manages virtually everything including OS, app, and patching; the customer manages users, data, and access policies." },
      { id: "D", text: "On-premises colocation", why: "In colocation, the customer still owns and maintains their own physical server hardware and hypervisors." }
    ],
    correct: ["A"],
    explanation: "Customer responsibility decreases left-to-right: **On-Prem** → **IaaS** (you manage OS+) → **PaaS** (you manage App/Data+) → **SaaS** (you manage Data/Users only).",
    tip: "IaaS = Virtual servers (you patch OS). PaaS = App platform. SaaS = Ready software (login & use)."
  },
  {
    id: "EM-05",
    domain: "d1",
    subtopic: "IPv6 Addressing",
    difficulty: "hard",
    type: "single",
    objective: "1.9",
    prompt: "In IPv6 Router Advertisement (RA) messages, what happens when a router sends **M = 0 and O = 1** flags?",
    options: [
      { id: "A", text: "Stateful DHCPv6 assigns both IPv6 addresses and DNS servers", why: "Stateful DHCPv6 requires **M = 1** (Managed Address Configuration flag)." },
      { id: "B", text: "Stateless DHCPv6: Host generates its own IPv6 address via SLAAC and queries DHCPv6 ONLY for other options (like DNS)", why: "Correct! `M=0` means SLAAC builds the IPv6 address; `O=1` (Other Configuration) tells the host to fetch DNS/NTP/domain options from DHCPv6." },
      { id: "C", text: "IPv6 auto-configuration is completely disabled", why: "With A=1, M=0, O=1, SLAAC works normally alongside stateless DHCPv6." },
      { id: "D", text: "Hosts fall back to IPv4 APIPA 169.254.x.x", why: "IPv6 hosts never fall back to IPv4 APIPA." }
    ],
    correct: ["B"],
    explanation: "IPv6 RA flag trio: **SLAAC only** (A=1, M=0, O=0) | **Stateless DHCPv6** (A=1, M=0, O=1 — SLAAC for IP, DHCPv6 for DNS) | **Stateful DHCPv6** (A=0, M=1, O=x — DHCPv6 for everything).",
    tip: "Remember: **M** = **M**anaged IP address. **O** = **O**ther info (DNS)."
  },
  {
    id: "EM-06",
    domain: "d1",
    subtopic: "Wireless Principles",
    difficulty: "medium",
    type: "single",
    objective: "1.11",
    prompt: "Which key **Wi-Fi 6 (IEEE 802.11ax)** efficiency technology allows an access point to divide a single wireless channel into smaller sub-carriers (Resource Units) to serve **multiple clients simultaneously in the same transmission window**?",
    options: [
      { id: "A", text: "OFDMA (Orthogonal Frequency-Division Multiple Access)", why: "Correct! OFDMA splits channels into sub-channel Resource Units so multiple devices (IoT, phones, laptops) transmit/receive simultaneously with lower latency." },
      { id: "B", text: "WEP Static RC4", why: "WEP is a broken legacy encryption protocol from 1999." },
      { id: "C", text: "CSMA/CD", why: "CSMA/CD is legacy wired half-duplex Ethernet collision detection — Wi-Fi uses CSMA/CA (Collision Avoidance)." },
      { id: "D", text: "TKIP", why: "TKIP is a deprecated WPA1 encryption cipher." }
    ],
    correct: ["A"],
    explanation: "Wi-Fi 6 (802.11ax) highlights: **OFDMA** (multi-user efficiency), **BSS Coloring** (reduces co-channel interference), **TWT** (Target Wake Time saves IoT battery), and **MU-MIMO** (uplink & downlink).",
    tip: "Wired half-duplex = CSMA/CD. Wireless = CSMA/CA (Avoidance). Wi-Fi 6 efficiency = **OFDMA**."
  },
  {
    id: "EM-07",
    domain: "d1",
    subtopic: "TCP vs UDP",
    difficulty: "medium",
    type: "single",
    objective: "1.5",
    prompt: "Which TCP mechanism dynamically adjusts how many bytes a sender can transmit before waiting for an acknowledgment (`ACK`) to prevent overwhelming a busy receiver?",
    options: [
      { id: "A", text: "TCP Windowing (Flow Control)", why: "Correct! The receiver advertises its available buffer size in the TCP Window field, dynamically shrinking or expanding the sender's unacknowledged data in flight." },
      { id: "B", text: "TTL Decrement", why: "TTL (Layer 3 IP header) prevents routing loops; it does not regulate TCP buffer overflow." },
      { id: "C", text: "MAC Aging Timer", why: "MAC aging controls CAM table entries on Layer 2 switches (default 300s)." },
      { id: "D", text: "ARP Cache Timeout", why: "ARP cache timeout expires IP-to-MAC mappings." }
    ],
    correct: ["A"],
    explanation: "TCP Windowing (Sliding Window) enables **flow control** so a fast server never floods a slower mobile client's receive buffer.",
    tip: "3-Way Handshake = Connection setup. Seq/ACK = Reliability & ordering. **Window Size** = Flow control!"
  },
  {
    id: "EM-08",
    domain: "d1",
    subtopic: "Physical & Cabling",
    difficulty: "easy",
    type: "single",
    objective: "1.3",
    prompt: "Which cable allows modern Ethernet switches with **Auto-MDIX** disabled to connect two **like devices** (e.g., PC-to-PC or older Switch-to-Switch) directly without a hub?",
    options: [
      { id: "A", text: "Crossover Ethernet cable (T568A on one end, T568B on the other)", why: "Correct! Crossover swaps transmit (1,2) and receive (3,6) pairs so two like devices don't transmit on the exact same wires." },
      { id: "B", text: "Straight-through cable (T568B on both ends)", why: "Straight-through connects unlike devices (PC→Switch, Switch→Router) unless Auto-MDIX is active." },
      { id: "C", text: "Rollover console cable", why: "Used strictly for serial console management (RS-232/USB), not Ethernet data links." },
      { id: "D", text: "Coaxial RG-6 cable", why: "Used for cable TV / DOCSIS broadband, not Ethernet PC-to-PC links." }
    ],
    correct: ["A"],
    explanation: "Classic rule: **Like devices** (Switch↔Switch, Router↔Router, PC↔PC) → **Crossover**. **Unlike devices** (PC↔Switch, Switch↔Router) → **Straight-through**. Modern Gigabit NICs auto-detect via **Auto-MDIX**!",
    tip: "If Auto-MDIX is OFF: Like = Crossover, Unlike = Straight-through. (Note: Router↔PC counts as LIKE because both transmit on pins 1,2!)"
  },

  // --- DOMAIN 2: Network Access — Show Commands, STP Tiebreakers, WLC Security ---
  {
    id: "EM-09",
    domain: "d2",
    subtopic: "EtherChannel",
    difficulty: "medium",
    type: "single",
    objective: "2.4",
    prompt: "Examine the `show etherchannel summary` output below. What is the operational state of **`Po1`** and physical port **`Gi0/2`**?",
    exhibit: "Group  Port-channel  Protocol    Ports\n------+-------------+-----------+-----------------------------\n1      Po1(SU)       LACP        Gi0/1(P)  Gi0/2(I)  Gi0/3(P)",
    options: [
      { id: "A", text: "Po1 is Layer 2 in use and up; Gi0/2 is stand-alone (NOT bundled) likely due to a config mismatch", why: "Correct! `(SU)` means Layer 2 (`S`) and In-use (`U`). `(P)` means bundled in port-channel. **`(I)`** means **stand-alone** — check speed, duplex, VLANs, or trunk settings on `Gi0/2`!" },
      { id: "B", text: "Po1 is Layer 3 routed and all 3 ports are active", why: "Layer 3 routed would show `(RU)`, not `(SU)`. `(I)` indicates stand-alone, NOT bundled." },
      { id: "C", text: "Gi0/2 is err-disabled due to BPDU Guard", why: "Err-disabled shows `(D)` (down) or `(err-disabled)` in port status, not `(I)`." },
      { id: "D", text: "LACP failed completely on Po1", why: "`Gi0/1(P)` and `Gi0/3(P)` are both actively bundled inside `Po1(SU)`!" }
    ],
    correct: ["A"],
    explanation: "`show etherchannel summary` flags: **`S`** = Layer 2, **`R`** = Layer 3, **`U`** = In use, **`D`** = Down, **`P`** = Bundled in port-channel, **`I`** = Stand-alone (mismatch!), **`s`** = Suspended.",
    tip: "On exam exhibits, always scan inside the parentheses: **`(SU)` + `(P)`** = healthy Layer 2 EtherChannel!"
  },
  {
    id: "EM-10",
    domain: "d2",
    subtopic: "Spanning Tree (STP)",
    difficulty: "hard",
    type: "single",
    objective: "2.5",
    prompt: "SW4 is NOT the Root Bridge and has two links to SW2 (same path cost to Root and same Sender Bridge ID!). Which **final tiebreaker** decides SW4's **Root Port**?",
    options: [
      { id: "A", text: "Lowest **Sender** Port ID (upstream switch port priority + port number)", why: "Correct! Exact Root Port tiebreakers: 1) Lowest total Root Path Cost, 2) Lowest Sender Bridge ID, 3) Lowest **Sender** Port ID (e.g., Gi0/1 beats Gi0/2 on the upstream switch!), 4) Lowest local port ID." },
      { id: "B", text: "Highest local MAC address on SW4", why: "STP NEVER picks highest MAC addresses." },
      { id: "C", text: "Lowest VLAN ID", why: "Both links carry the same VLAN STP instance." },
      { id: "D", text: "Random selection after 20 seconds", why: "STP is completely deterministic — never random." }
    ],
    correct: ["A"],
    explanation: "Cisco LOVES this trick: two parallel cables between SW4 and SW2 tie on Root Path Cost AND Sender BID — the port plugged into the **upstream Sender's lowest Port ID** (e.g. `Fa0/1` over `Fa0/2`) becomes the Root Port!",
    tip: "Remember: **Sender** Port ID (the upstream switch sending BPDUs) breaks the tie — NOT your own local port number!"
  },
  {
    id: "EM-11",
    domain: "d2",
    subtopic: "Spanning Tree (STP)",
    difficulty: "medium",
    type: "single",
    objective: "2.5",
    prompt: "Which `show` command immediately reveals whether the current switch is the **Root Bridge** AND displays each port's STP Role (`Root`, `Desg`, `Altn`), State (`FWD`, `BLK`), and Cost?",
    options: [
      { id: "A", text: "`show spanning-tree`", why: "Correct! Shows Root ID vs Bridge ID (prints `This bridge is the root` if it is root), plus every interface's Role, Sts, Cost, and Prio.Nbr." },
      { id: "B", text: "`show vlan brief`", why: "Displays VLAN names and access port assignments — no STP roles or costs." },
      { id: "C", text: "`show interfaces trunk`", why: "Displays trunk encapsulation, native VLAN, and allowed VLAN list — not Root Bridge ID." },
      { id: "D", text: "`show cdp neighbors`", why: "Shows directly connected Cisco neighbor hostnames and ports, not STP topology." }
    ],
    correct: ["A"],
    explanation: "Add `vlan <id>` (e.g., `show spanning-tree vlan 10`) to focus strictly on a single VLAN instance during exam troubleshooting.",
    tip: "Check Root ID == Bridge ID inside `show spanning-tree`!"
  },
  {
    id: "EM-12",
    domain: "d2",
    subtopic: "VLANs & Trunking",
    difficulty: "medium",
    type: "single",
    objective: "2.2",
    prompt: "An engineer sees this console log repeatedly on `SW1`: `%CDP-4-NATIVE_VLAN_MISMATCH: Native VLAN mismatch discovered on GigabitEthernet0/1 (99), with SW2 GigabitEthernet0/1 (1).` What is the impact and fix?",
    options: [
      { id: "A", text: "Untagged frames from VLAN 99 on SW1 enter VLAN 1 on SW2; configure `switchport trunk native vlan 99` on SW2 Gi0/1 (matching both ends)", why: "Correct! Mismatched native VLANs leak untagged frames across VLANs and cause STP/connectivity problems. Match the native VLAN ID identically on both ends of the trunk." },
      { id: "B", text: "Normal harmless log — ignore it permanently", why: "A native VLAN mismatch is a serious Layer 2 misconfiguration and VLAN-hopping security risk." },
      { id: "C", text: "Fix by enabling `ip routing` on SW1", why: "Layer 3 routing does not fix a Layer 2 untagged trunk mismatch." },
      { id: "D", text: "Disable CDP globally to fix the traffic leakage", why: "`no cdp run` only hides the warning log — the actual VLAN leakage keeps happening!" }
    ],
    correct: ["A"],
    explanation: "Both ends of an 802.1Q trunk MUST agree on the exact same native VLAN ID (best practice: dedicated unused VLAN like 99 or 999).",
    tip: "Exam trap: Disabling CDP hides the error message but NEVER fixes a native VLAN mismatch!"
  },
  {
    id: "EM-13",
    domain: "d2",
    subtopic: "Wireless Architecture",
    difficulty: "medium",
    type: "single",
    objective: "2.8",
    prompt: "When configuring an enterprise WLAN (SSID) in a Cisco WLC using **WPA2-Enterprise (802.1X)**, which external backend server authenticates individual employee usernames/passwords or certificates?",
    options: [
      { id: "A", text: "RADIUS server (e.g., Cisco ISE)", why: "Correct! WPA2/WPA3-Enterprise delegates per-user authentication via 802.1X/EAP from the WLC to a RADIUS server (UDP 1812/1813)." },
      { id: "B", text: "DHCP server", why: "DHCP assigns IP addresses and DNS settings — it does not verify user credentials." },
      { id: "C", text: "NTP server", why: "NTP synchronizes clock time across devices." },
      { id: "D", text: "TFTP server", why: "TFTP transfers files/configs without authentication." }
    ],
    correct: ["A"],
    explanation: "Personal Wi-Fi = single shared passphrase (PSK / SAE). **Enterprise Wi-Fi** = unique per-user login/cert using **802.1X + EAP + RADIUS** (UDP 1812/1813).",
    tip: "WLC acts as the **Authenticator**, laptop = **Supplicant**, Cisco ISE/RADIUS = **Authentication Server**!"
  },
  {
    id: "EM-14",
    domain: "d2",
    subtopic: "CDP & LLDP",
    difficulty: "easy",
    type: "single",
    objective: "2.3",
    prompt: "Which command shows the **management IPv4 address** and **IOS software version** of every directly connected Cisco neighbor?",
    options: [
      { id: "A", text: "`show cdp neighbors`", why: "`show cdp neighbors` shows only Device ID, Local Intf, Holdtime, Capability, Platform, and Port ID — NO IP address or IOS version!" },
      { id: "B", text: "`show cdp neighbors detail`", why: "Correct! Adding **`detail`** displays each neighbor's IP address(es), exact IOS version string, duplex, and native VLAN." },
      { id: "C", text: "`show mac address-table`", why: "Lists learned Layer 2 MAC addresses, not neighbor IPs or IOS versions." },
      { id: "D", text: "`show arp`", why: "Maps IP to MAC addresses on local subnets, without IOS version or remote port info." }
    ],
    correct: ["B"],
    explanation: "Classic Cisco CLI test: `show cdp neighbors` omits IP addresses; you MUST add **`detail`** (or `show lldp neighbors detail`) to view neighbor management IPs and IOS versions.",
    tip: "Need the neighbor's IP? Always pick the command with **`detail`**!"
  },

  // --- DOMAIN 3: IP Connectivity — Config Debugging, OSPF Show Outputs, Inter-VLAN ---
  {
    id: "EM-15",
    domain: "d3",
    subtopic: "OSPFv2",
    difficulty: "hard",
    type: "single",
    objective: "3.4",
    prompt: "An engineer tries to form an OSPF adjacency between **R1** and **R2** over `Gi0/0`, but `show ip ospf neighbor` is completely **EMPTY**. Inspect the running config snippet — what is the bug?",
    exhibit: "R1:\ninterface Gi0/0\n ip address 10.1.12.1 255.255.255.252\nrouter ospf 1\n passive-interface default\n network 10.1.12.0 0.0.0.3 area 0\n\nR2:\ninterface Gi0/0\n ip address 10.1.12.2 255.255.255.252\nrouter ospf 2\n network 10.1.12.0 0.0.0.3 area 0",
    options: [
      { id: "A", text: "Process IDs differ (`ospf 1` vs `ospf 2`)", why: "Trap! OSPF Process ID is locally significant — differing process IDs NEVER stop an adjacency!" },
      { id: "B", text: "R1 has `passive-interface default` without `no passive-interface Gi0/0`, so R1 sends ZERO Hellos on Gi0/0", why: "Correct! `passive-interface default` silences OSPF Hellos on ALL interfaces. You must add `no passive-interface Gi0/0` on router-to-router links!" },
      { id: "C", text: "Wildcard mask `0.0.0.3` does not match `/30`", why: "`0.0.0.3` IS the exact wildcard mask for `/30` (255.255.255.252)." },
      { id: "D", text: "Both routers need Area 1 instead of Area 0", why: "Area 0 is the mandatory backbone area and matches on both ends." }
    ],
    correct: ["B"],
    explanation: "Classic real-exam simlet bug! Always check for `passive-interface` on transit links whenever `show ip ospf neighbor` is empty despite matching subnets and Area IDs.",
    tip: "With `passive-interface default`, remember to explicitly run `no passive-interface <link>` on every uplink!"
  },
  {
    id: "EM-16",
    domain: "d3",
    subtopic: "OSPFv2",
    difficulty: "medium",
    type: "single",
    objective: "3.4",
    prompt: "On an Ethernet broadcast network with four OSPF routers (R1=DR, R2=BDR, R3=DROther, R4=DROther), what neighbor state is **completely NORMAL** between **R3 and R4**?",
    options: [
      { id: "A", text: "`FULL/DROTHER`", why: "DROthers only form FULL adjacencies with the DR and BDR — NOT with each other!" },
      { id: "B", text: "`2WAY/DROTHER`", why: "Correct! Stopping at `2WAY/DROTHER` between two DROthers is intentional by design so LSA flooding scales cleanly instead of building a full mesh." },
      { id: "C", text: "`EXSTART/DROTHER`", why: "`EXSTART` indicates a stuck DBD negotiation (usually MTU mismatch)." },
      { id: "D", text: "`INIT/DROTHER`", why: "`INIT` means one-way Hello visibility (ACL/firewall blocking return packets)." }
    ],
    correct: ["B"],
    explanation: "Don't waste time troubleshooting `2WAY/DROTHER` between two non-DR/BDR routers — that state is 100% healthy and expected!",
    tip: "DROther ↔ DR/BDR = **`FULL`**. DROther ↔ DROther = **`2WAY/DROTHER`** (NORMAL!)."
  },
  {
    id: "EM-17",
    domain: "d3",
    subtopic: "Inter-VLAN Routing",
    difficulty: "hard",
    type: "single",
    objective: "3.1",
    prompt: "On a Layer 3 Catalyst switch, you configure `interface vlan 50`, assign `192.168.50.1/24`, and run `no shutdown`. Yet `show ip interface brief` shows `Vlan50` as **`up / down`** (protocol down). Why?",
    options: [
      { id: "A", text: "You forgot to enable `ipv6 unicast-routing`", why: "IPv6 routing has zero effect on an IPv4 SVI protocol status." },
      { id: "B", text: "There is no active (up/up) access or trunk port carrying VLAN 50 in STP forwarding state (or VLAN 50 doesn't exist in the VLAN database)", why: "Correct! Cisco’s **SVI Autostate** rule keeps `Vlan50` protocol-down until: 1) VLAN 50 exists, AND 2) at least one active physical port carrying VLAN 50 is up/up and forwarding." },
      { id: "C", text: "SVIs require `encapsulation dot1Q 50`", why: "`encapsulation dot1Q` is ONLY for router subinterfaces (ROAS), NOT switch SVIs." },
      { id: "D", text: "You must run `switchport mode trunk` on `interface vlan 50`", why: "SVIs are virtual Layer 3 interfaces and do not accept `switchport` commands." }
    ],
    correct: ["B"],
    explanation: "Create VLAN 50 (`vlan 50`) and assign at least one active up/up access port (or trunk allowing VLAN 50) — the SVI immediately turns `up / up`!",
    tip: "SVI checklist: `vlan X` exists + ≥1 active forwarding port in VLAN X + `no shutdown`!"
  },
  {
    id: "EM-18",
    domain: "d3",
    subtopic: "Routing Table Logic",
    difficulty: "medium",
    type: "single",
    objective: "3.1",
    prompt: "What does the asterisk `*` signify in `S*   0.0.0.0/0 [1/0] via 203.0.113.1` inside `show ip route`?",
    options: [
      { id: "A", text: "Candidate default route (gateway of last resort)", why: "Correct! The `*` marks a route as a **candidate default** (`0.0.0.0/0` or `O*E2 0.0.0.0/0`) used when no more specific route matches." },
      { id: "B", text: "Corrupted or unreachable route", why: "Unreachable routes are removed from the routing table altogether." },
      { id: "C", text: "Route learned over a wireless link", why: "No wireless marker exists in `show ip route`." },
      { id: "D", text: "Floating backup route with AD 255", why: "AD 255 routes are never installed in the routing table." }
    ],
    correct: ["A"],
    explanation: "`*` = Candidate default route. You will see it on static defaults (`S*`), OSPF defaults (`O*E2`), and DHCP-learned defaults.",
    tip: "Also check the top line: `Gateway of last resort is 203.0.113.1 to network 0.0.0.0`."
  },
  {
    id: "EM-19",
    domain: "d3",
    subtopic: "FHRP & HSRP",
    difficulty: "medium",
    type: "single",
    objective: "3.5",
    prompt: "What virtual **default gateway IP** should host PCs be configured with when R1 is `192.168.10.2`, R2 is `192.168.10.3`, and HSRP is configured with `standby 10 ip 192.168.10.1`?",
    options: [
      { id: "A", text: "192.168.10.2 (R1 physical IP)", why: "If R1 dies, PCs lose their default gateway completely — defeating HSRP!" },
      { id: "B", text: "192.168.10.1 (HSRP Virtual IP)", why: "Correct! All end hosts point to the shared HSRP Virtual IP (`192.168.10.1`). If R1 fails, R2 seamlessly takes over the VIP and Virtual MAC (`0000.0c07.ac0a`)." },
      { id: "C", text: "192.168.10.3 (R2 physical IP)", why: "Same problem — no failover if R2 goes offline." },
      { id: "D", text: "224.0.0.2 (HSRPv1 multicast)", why: "224.0.0.2 is only for router-to-router Hello messages, never a host gateway." }
    ],
    correct: ["B"],
    explanation: "Notice group 10 in hex = `0a`, so HSRPv1 Virtual MAC is `0000.0c07.ac0a`. PCs never even need to change ARP tables when failover occurs!",
    tip: "Host Gateway = **HSRP Virtual IP** (always!)."
  },
  {
    id: "EM-20",
    domain: "d3",
    subtopic: "Static & Floating Static",
    difficulty: "medium",
    type: "cli",
    objective: "3.3",
    prompt: "CLI / Written Answer: Enter the Cisco IOS global command to configure a **floating static route** to `172.16.50.0/24` via next-hop `10.0.0.2` as a backup behind **OSPF (AD 110)** using AD **130**.",
    exhibit: "R1(config)# ?",
    acceptedAnswers: ["ip route 172.16.50.0 255.255.255.0 10.0.0.2 130"],
    placeholder: "ip route <net> <mask> <next-hop> <AD>",
    hint: "Syntax: `ip route 172.16.50.0 255.255.255.0 10.0.0.2 ...`",
    explanation: "Adding `130` at the end raises the static route's Administrative Distance above OSPF's `110`, so it stays dormant until OSPF withdraws `172.16.50.0/24`.",
    wrongExamples: [
      { answer: "ip route 172.16.50.0 255.255.255.0 10.0.0.2", why: "Missing AD! Defaults to AD 1, which immediately overrides OSPF instead of backing it up!" },
      { answer: "ip route 172.16.50.0 0.0.0.255 10.0.0.2 130", why: "Static routes use **subnet masks**, NOT wildcard masks!" }
    ],
    tip: "Static routes = Subnet mask. OSPF/ACLs = Wildcard mask!"
  },

  // --- DOMAIN 4: IP Services — DNS Records, NAT Debugging, NTP Verification ---
  {
    id: "EM-21",
    domain: "d4",
    subtopic: "NAT & PAT",
    difficulty: "hard",
    type: "single",
    objective: "4.1",
    prompt: "Internal hosts cannot access the Internet even though PAT is configured. Inspect the config below — why does `show ip nat translations` remain **EMPTY**?",
    exhibit: "access-list 1 permit 192.168.10.0 0.0.0.255\nip nat inside source list 1 interface GigabitEthernet0/1 overload\ninterface GigabitEthernet0/0\n ip address 192.168.10.1 255.255.255.0\ninterface GigabitEthernet0/1\n ip address 203.0.113.2 255.255.255.252",
    options: [
      { id: "A", text: "Missing `ip nat inside` on Gi0/0 and `ip nat outside` on Gi0/1", why: "Correct! Classic Cisco exam bug — the router has no idea which interface is the LAN side vs ISP side until you mark `ip nat inside` and `ip nat outside`!" },
      { id: "B", text: "ACL 1 must be an Extended ACL", why: "Standard ACLs (1–99) are the standard choice for `ip nat inside source list`." },
      { id: "C", text: "`overload` is invalid with an interface name", why: "`overload` IS required when sharing a single interface IP (PAT)." },
      { id: "D", text: "Wildcard mask should be `255.255.255.0`", why: "`0.0.0.255` is the correct wildcard mask for `/24`." }
    ],
    correct: ["A"],
    explanation: "Always verify all 3 NAT pieces: 1) ACL matches internal subnet, 2) `ip nat inside source list ... overload` statement, 3) **`ip nat inside`** on LAN port + **`ip nat outside`** on WAN/ISP port!",
    tip: "Empty `show ip nat translations`? Check `ip nat inside` / `outside` FIRST!"
  },
  {
    id: "EM-22",
    domain: "d4",
    subtopic: "DNS",
    difficulty: "easy",
    type: "matching",
    objective: "4.3",
    prompt: "Match each **DNS resource record type** to what it resolves.",
    pairs: [
      { left: "A Record", right: "Hostname → IPv4 address", why: "Maps a domain name (e.g., www.example.com) to a 32-bit IPv4 address." },
      { left: "AAAA Record", right: "Hostname → IPv6 address", why: "Quad-A maps a hostname to a 128-bit IPv6 address." },
      { left: "CNAME", right: "Alias → Canonical hostname", why: "Points one hostname alias to another real domain name." },
      { left: "MX Record", right: "Mail server for a domain", why: "Identifies the SMTP email server(s) handling mail for the domain." },
      { left: "PTR Record", right: "IP address → Hostname (reverse)", why: "Used for reverse DNS lookups (IP back to FQDN)." }
    ],
    explanation: "DNS runs primarily over UDP 53 for standard queries and TCP 53 for zone transfers / large responses.",
    tip: "A = IPv4 (32-bit). **AAAA** = IPv6 (4 × 32 = 128-bit!)."
  },
  {
    id: "EM-23",
    domain: "d4",
    subtopic: "NTP",
    difficulty: "medium",
    type: "single",
    objective: "4.2",
    prompt: "In `show ntp associations` output, what does the asterisk **`*`** in front of a time server IP (`*~10.1.1.10`) indicate?",
    options: [
      { id: "A", text: "The router is actively **synchronized** to that NTP master clock", why: "Correct! `*` = system peer (actively synced), `~` = statically configured server." },
      { id: "B", text: "Authentication failed for that server", why: "Failed/unusable servers show no `*` and reach `0` or Stratum 16." },
      { id: "C", text: "The server is down/unreachable", why: "An unreachable server has `reach 0` and no `*`." },
      { id: "D", text: "The router is rejecting the server's stratum", why: "Rejected servers show `x` or no selection symbol." }
    ],
    correct: ["A"],
    explanation: "Quick NTP check: run `show ntp status` (`Clock is synchronized, stratum X`) and `show ntp associations` (`*` next to the synced server).",
    tip: "`*` in `show ntp associations` = **Synchronized**!"
  },
  {
    id: "EM-24",
    domain: "d4",
    subtopic: "DHCP",
    difficulty: "medium",
    type: "single",
    objective: "4.3",
    prompt: "You configure a router as a DHCP server for `192.168.10.0/24`, and the router's own gateway IP is `192.168.10.1`. Which command prevents the router from handing out `.1` through `.10` to client PCs?",
    options: [
      { id: "A", text: "`ip dhcp excluded-address 192.168.10.1 192.168.10.10` (in global config mode)", why: "Correct! `ip dhcp excluded-address` is configured **outside** the pool in global config mode and reserves the listed IP range from leasing." },
      { id: "B", text: "`exclude 192.168.10.1 192.168.10.10` inside `dhcp-config`", why: "There is no `exclude` command inside DHCP pool sub-mode — a classic IOS trap!" },
      { id: "C", text: "`ip dhcp pool reserve 192.168.10.1`", why: "Invalid Cisco IOS command." },
      { id: "D", text: "`no ip address 192.168.10.1`", why: "That deletes your gateway interface IP!" }
    ],
    correct: ["A"],
    explanation: "Always enter `ip dhcp excluded-address <low-ip> <high-ip>` in **global config mode** `(config)#`, NOT inside `(dhcp-config)#`.",
    tip: "Verify leased client IPs with `show ip dhcp binding`!"
  },

  // --- DOMAIN 5: Security — Device Hardening, ACL Direction, IPsec, DHCP Snooping ---
  {
    id: "EM-25",
    domain: "d5",
    subtopic: "Password & Device Hardening",
    difficulty: "medium",
    type: "single",
    objective: "5.3",
    prompt: "Which global command automatically locks out brute-force SSH/Telnet login attempts for **120 seconds** if **3 failed logins** occur within **60 seconds**?",
    options: [
      { id: "A", text: "`login block-for 120 attempts 3 within 60`", why: "Correct! Cisco IOS Login Enhancements (`login block-for`) puts the router in quiet mode for 120s to stop password guessing attacks." },
      { id: "B", text: "`exec-timeout 2 0`", why: "`exec-timeout` disconnects an **idle** CLI session after 2 minutes; it does not stop brute-force attempts." },
      { id: "C", text: "`service password-encryption`", why: "Applies weak Type 7 obfuscation to plain-text passwords in running-config." },
      { id: "D", text: "`security passwords min-length 10`", why: "Enforces minimum password length when configuring new passwords, not login lockout." }
    ],
    correct: ["A"],
    explanation: "Great hardening bundle: `login block-for 120 attempts 3 within 60` + `exec-timeout 5 0` on lines + `enable secret` + `transport input ssh` + `banner motd`.",
    tip: "Syntax order: **`block-for` → `attempts` → `within`** (B-A-W)."
  },
  {
    id: "EM-26",
    domain: "d5",
    subtopic: "VPNs",
    difficulty: "medium",
    type: "single",
    objective: "5.4",
    prompt: "In an **IPsec Site-to-Site VPN**, which protocol provides **confidentiality (encryption), integrity, and origin authentication** for the actual user data packets?",
    options: [
      { id: "A", text: "ESP (Encapsulating Security Payload — IP Protocol 50)", why: "Correct! ESP provides encryption (AES), integrity (HMAC-SHA), and authentication — which is why modern VPNs almost always use ESP." },
      { id: "B", text: "AH (Authentication Header — IP Protocol 51)", why: "AH provides integrity and authentication ONLY — it provides **NO encryption**!" },
      { id: "C", text: "GRE (IP Protocol 47)", why: "GRE encapsulates multicast/routing packets, with NO encryption or authentication." },
      { id: "D", text: "CDP", why: "CDP is local Layer 2 neighbor discovery." }
    ],
    correct: ["A"],
    explanation: "**ESP** (Proto 50) = **E**ncrypts + Authenticates + Integrity. **AH** (Proto 51) = Authenticates + Integrity only (NO encryption). **IKE** (UDP 500/4500) negotiates the keys!",
    tip: "Easy memory hook: **E**SP = **E**ncryption! AH = Auth only."
  },
  {
    id: "EM-27",
    domain: "d5",
    subtopic: "Layer 2 Security",
    difficulty: "medium",
    type: "single",
    objective: "5.7",
    prompt: "Which command displays the **IP-to-MAC-to-VLAN-to-Port** database dynamically built by DHCP Snooping on a Catalyst switch?",
    options: [
      { id: "A", text: "`show ip dhcp snooping binding`", why: "Correct! Lists every legitimate client's MAC, leased IP, lease timer, VLAN, and interface — the exact table Dynamic ARP Inspection (DAI) trusts!" },
      { id: "B", text: "`show mac address-table`", why: "Shows MAC-to-Port only (no IP addresses)." },
      { id: "C", text: "`show port-security`", why: "Shows port security violation counts and max MAC limits." },
      { id: "D", text: "`show access-lists`", why: "Displays ACL permit/deny statements and hit counters." }
    ],
    correct: ["A"],
    explanation: "Verify snooping health with `show ip dhcp snooping` (global/VLAN/trusted ports) and `show ip dhcp snooping binding` (active client bindings).",
    tip: "DHCP Snooping binding table = **IP + MAC + VLAN + Port**!"
  },
  {
    id: "EM-28",
    domain: "d5",
    subtopic: "ACLs (Access Control Lists)",
    difficulty: "hard",
    type: "single",
    objective: "5.6",
    prompt: "An admin wants to **block PC `10.1.1.5`** from reaching web server `192.168.50.10` over **HTTPS**, while allowing **everything else**. They type these two lines — why does **`10.1.1.5` STILL reach HTTPS**?",
    exhibit: "ip access-list extended BLOCK_WEB\n 10 permit ip any any\n 20 deny tcp host 10.1.1.5 host 192.168.50.10 eq 443",
    options: [
      { id: "A", text: "ACLs process top-down (first match wins): sequence `10 permit ip any any` matches first, so line `20 deny` is NEVER reached!", why: "Correct! Specific `deny` rules MUST always be placed ABOVE broader `permit ip any any` rules!" },
      { id: "B", text: "HTTPS uses port 80 instead of 443", why: "HTTPS uses TCP 443 (HTTP uses TCP 80)." },
      { id: "C", text: "Named ACLs ignore `deny` rules", why: "Named ACLs enforce `deny` normally and support sequence-number editing!" },
      { id: "D", text: "HTTPS runs over UDP instead of TCP", why: "HTTPS traditionally runs over TCP 443." }
    ],
    correct: ["A"],
    explanation: "Fix using sequence numbers inside named ACL: `no 10` then `30 permit ip any any` (so `20 deny ...` evaluates FIRST!).",
    tip: "Rule of ACL ordering: **Most Specific statements at the TOP**, broad permits at the BOTTOM!"
  },
  {
    id: "EM-29",
    domain: "d5",
    subtopic: "Security Concepts",
    difficulty: "easy",
    type: "single",
    objective: "5.1",
    prompt: "What is the key difference between a **Vulnerability**, a **Threat**, and an **Exploit**?",
    options: [
      { id: "A", text: "Vulnerability = weakness; Threat = potential danger/actor; Exploit = actual technique/code used to take advantage of the weakness", why: "Correct! Example: unpatched router firmware (Vulnerability), attacker scanning the Internet (Threat), script triggering buffer overflow (Exploit)." },
      { id: "B", text: "All three terms are identical synonyms", why: "Cisco tests knowing each term distinctly in security fundamentals." },
      { id: "C", text: "Exploit = weakness; Vulnerability = firewall rule", why: "Reversed and incorrect." },
      { id: "D", text: "Threat = patch released by vendor", why: "A patch is a **mitigation / remediation**, not a threat." }
    ],
    correct: ["A"],
    explanation: "Risk = Threat × Vulnerability × Impact. **Mitigation** reduces risk via patching, ACLs, MFA, and training.",
    tip: "Weakness = **Vulnerability**. Actor/Danger = **Threat**. Attack tool = **Exploit**."
  },
  {
    id: "EM-30",
    domain: "d5",
    subtopic: "Password & Device Hardening",
    difficulty: "easy",
    type: "cli",
    objective: "5.3",
    prompt: "CLI / Written Answer: Enter the Cisco IOS global configuration command to encrypt all existing clear-text passwords (like `line console` / `enable password`) in `running-config`.",
    exhibit: "R1(config)# ?",
    acceptedAnswers: ["service password-encryption"],
    placeholder: "service ...",
    hint: "Two words starting with `service`.",
    explanation: "`service password-encryption` converts clear-text Type 0 passwords into weak reversible Type 7 cipher to stop casual shoulder-surfing. Still always use `enable secret` and `username ... secret` for strong hashing!",
    wrongExamples: [
      { answer: "enable secret", why: "Sets the privileged EXEC password using a strong hash, doesn't encrypt other lines." },
      { answer: "crypto key generate rsa", why: "Generates RSA keys for SSH, doesn't encrypt passwords in config." }
    ],
    tip: "`service password-encryption` = Type 7 (stops shoulder-surfing, easily cracked!)."
  },

  // --- DOMAIN 6: v1.1 AI/ML, NETCONF/RESTCONF/YANG, Git/CI-CD Basics ---
  {
    id: "EM-31",
    domain: "d6",
    subtopic: "AI & ML in Networking",
    difficulty: "easy",
    type: "single",
    objective: "6.7",
    prompt: "CCNA v1.1 topic: How do **Generative AI** tools differ from traditional **predictive Machine Learning (ML)** in enterprise network operations?",
    options: [
      { id: "A", text: "Predictive ML detects anomalies and forecasts trends from historical telemetry; Generative AI creates new human-readable outputs (configs, troubleshooting summaries, scripts) from prompts", why: "Correct! ML shines at baseline anomaly detection, root-cause clustering, and capacity forecasting; GenAI assists engineers by drafting configs, summarizing alerts, and generating automation scripts (always review outputs before production!)." },
      { id: "B", text: "Generative AI completely replaces all physical switches and routers", why: "AI assists operations; physical hardware still forwards packets." },
      { id: "C", text: "Predictive ML can only run on cables slower than 100 Mbps", why: "ML scales across 10G/100G/400G telemetry streams." },
      { id: "D", text: "Generative AI requires zero validation before pushing ACL changes to production", why: "Huge risk! Engineers MUST always review and test AI-generated configurations before deployment." }
    ],
    correct: ["A"],
    explanation: "CCNA v1.1 objective 6.7 asks you to recognize **AI (Generative & Predictive)** and **Machine Learning** capabilities inside network management platforms like Cisco Catalyst Center Assurance.",
    tip: "Predictive ML = Spot patterns & anomalies. **Generative AI** = Create drafts, summaries, scripts (always verify!)."
  },
  {
    id: "EM-32",
    domain: "d6",
    subtopic: "NETCONF, RESTCONF & YANG",
    difficulty: "hard",
    type: "matching",
    objective: "6.4 / 6.6",
    prompt: "Match each modern network programmability standard to its transport, port, or data format.",
    pairs: [
      { left: "NETCONF", right: "SSH (TCP 830) · XML", why: "Programmatic successor to CLI using RPCs over SSH port 830 with structured XML payloads." },
      { left: "RESTCONF", right: "HTTPS (TCP 443) · JSON or XML", why: "RESTful HTTP-based interface exposing YANG models over HTTPS port 443." },
      { left: "YANG", right: "Data Modeling Language", why: "Defines the exact schema/structure of configuration and operational state data for NETCONF/RESTCONF." },
      { left: "JSON", right: "Lightweight {key: value} format", why: "Compact, human-readable format favored by REST APIs (no comments allowed)." }
    ],
    explanation: "Think of **YANG** as the blueprint/schema, **NETCONF** (TCP 830, XML) and **RESTCONF** (TCP 443, JSON/XML) as the transport protocols carrying data modeled by YANG.",
    tip: "NETCONF = TCP **830** (XML). RESTCONF = TCP **443** (JSON/XML). **YANG** = Data Model."
  },
  {
    id: "EM-33",
    domain: "d6",
    subtopic: "Terraform & IaC",
    difficulty: "medium",
    type: "ordering",
    objective: "6.5",
    prompt: "Put the standard **Terraform** Infrastructure-as-Code deployment workflow in exact execution order.",
    items: [
      "`terraform init` (Download provider plugins & initialize directory)",
      "`terraform plan` (Preview changes before touching infrastructure)",
      "`terraform apply` (Provision/modify real resources & update state file)",
      "`terraform destroy` (Tear down managed resources when retiring)"
    ],
    explanation: "Always run `plan` before `apply` to verify exactly what Terraform will create, modify, or destroy — preventing accidental production outages!",
    tip: "Mnemonic: **I-P-A-D** — `init` → `plan` → `apply` → `destroy`!"
  },
  {
    id: "EM-34",
    domain: "d6",
    subtopic: "REST APIs & HTTP",
    difficulty: "medium",
    type: "single",
    objective: "6.4",
    prompt: "Which REST API authentication approach requires the client script to first `POST` username/password to a login endpoint, receive a temporary string like **`X-Auth-Token`**, and include it in subsequent request headers?",
    options: [
      { id: "A", text: "Token-based authentication", why: "Correct! Cisco Catalyst Center (DNA Center) issues a short-lived token (typically 1 hour) passed via the `X-Auth-Token` HTTP header so credentials aren't sent on every single API call." },
      { id: "B", text: "Plain-text Telnet", why: "Telnet is CLI, not a REST API authentication mechanism." },
      { id: "C", text: "SNMPv1 community string", why: "SNMPv1 uses static clear-text community strings, not REST tokens." },
      { id: "D", text: "Anonymous public access", why: "Network controllers never permit anonymous API configuration." }
    ],
    correct: ["A"],
    explanation: "REST API auth types on CCNA: **Basic Auth** (Base64 username:password in every header — ALWAYS over HTTPS!), **Token-based** (`X-Auth-Token` / Bearer JWT), and **API Key**.",
    tip: "Never trust Base64 Basic Auth as encryption — Base64 is just encoding! Always pair with **HTTPS (TLS)**."
  },
  {
    id: "EM-35",
    domain: "d6",
    subtopic: "SDN & Control Plane",
    difficulty: "medium",
    type: "single",
    objective: "6.1",
    prompt: "In Cisco **Overlay vs. Underlay** controller-based fabrics (like SD-Access), what is the **Underlay** network?",
    options: [
      { id: "A", text: "The physical Layer 3 routed infrastructure (switches, cables, IS-IS/OSPF) providing basic IP reachability between fabric nodes", why: "Correct! The **Underlay** is the physical foundation; the **Overlay** (VXLAN/LISP tunnels) rides logically on top to carry segmented user VLANs and security policies." },
      { id: "B", text: "The virtual VXLAN tunnel carrying end-user VLAN traffic", why: "That describes the **Overlay**, not the Underlay." },
      { id: "C", text: "The web browser GUI used by admins", why: "That is the management plane dashboard." },
      { id: "D", text: "The employee Wi-Fi guest portal", why: "Guest portals sit inside the logical service/overlay layer." }
    ],
    correct: ["A"],
    explanation: "Simple picture: **Underlay** = physical roads/highways (cables, switches, OSPF/IS-IS). **Overlay** = virtual lanes/tunnels built on top (VXLAN/LISP/IPsec).",
    tip: "SD-Access trio: **Control** = LISP, **Data** = VXLAN, **Policy** = SGT (Security Group Tags)!"
  },
  {
    id: "EM-36",
    domain: "d6",
    subtopic: "Data Formats (JSON/XML/YAML)",
    difficulty: "medium",
    type: "single",
    objective: "6.6",
    prompt: "Look at the snippet below. Why will a strict **JSON** parser REJECT this payload?",
    exhibit: "{\n  'hostname': 'SW1-Core',\n  \"vlan\": 10,\n  # management vlan\n}",
    options: [
      { id: "A", text: "Uses single quotes around `'hostname'`, includes a `#` comment, and leaves a trailing comma after `10,`", why: "Correct! Strict JSON requires **double quotes** (`\"`), forbids `#` or `//` comments, and forbids trailing commas!" },
      { id: "B", text: "JSON cannot store integer numbers like `10`", why: "JSON natively supports numbers, strings, booleans, null, objects, and arrays." },
      { id: "C", text: "JSON requires `<xml>` closing tags", why: "Closing tags belong to XML, not JSON." },
      { id: "D", text: "JSON keys cannot contain letters", why: "JSON keys are always strings (usually letters/underscores)." }
    ],
    correct: ["A"],
    explanation: "Three classic JSON parser traps Cisco loves to test: 1) **Single quotes** → invalid! 2) **Comments (`#` / `//`)** → invalid! 3) **Trailing comma** before `}` or `]` → invalid!",
    tip: "Strict JSON check: Double quotes ONLY · NO comments · NO trailing commas!"
  }
]);
