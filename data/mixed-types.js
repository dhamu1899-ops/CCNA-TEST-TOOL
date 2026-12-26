window.CCNA_QUESTIONS = (window.CCNA_QUESTIONS || []).concat([
  // --- MATCHING QUESTIONS (Drag or Click-to-Pair) ---
  {
    id: "MX-01",
    domain: "d4",
    subtopic: "Ports & Protocols",
    difficulty: "easy",
    type: "matching",
    objective: "4.x / 1.5",
    prompt: "Match each network service/protocol on the left to its correct well-known transport protocol and port number on the right.",
    pairs: [
      { left: "SSH", right: "TCP 22", why: "SSH encrypts remote CLI sessions over TCP port 22 (replacing plain-text Telnet TCP 23)." },
      { left: "TFTP", right: "UDP 69", why: "Trivial FTP is lightweight and unauthenticated, running over UDP port 69." },
      { left: "NTP", right: "UDP 123", why: "Network Time Protocol synchronizes device clocks across strata over UDP port 123." },
      { left: "SNMP Traps", right: "UDP 162", why: "SNMP polling uses UDP 161, while asynchronous agent Traps/Informs go to UDP 162." },
      { left: "Syslog", right: "UDP 514", why: "Syslog forwards severity-tagged log messages to a central collector over UDP 514." }
    ],
    explanation: "Knowing core TCP/UDP ports is essential for ACL creation, firewall rules, and troubleshooting CCNA scenarios.",
    tip: "Remember the UDP-only management trio: TFTP (69), NTP (123), SNMP (161/162), Syslog (514)."
  },
  {
    id: "MX-02",
    domain: "d1",
    subtopic: "IPv6 Addressing",
    difficulty: "medium",
    type: "matching",
    objective: "1.8 / 1.9",
    prompt: "Match each IPv6 address type to its official prefix or address value.",
    pairs: [
      { left: "Global Unicast Address (GUA)", right: "2000::/3", why: "GUAs are globally unique and publicly routable across the Internet (assigned from 2000::/3)." },
      { left: "Link-Local Unicast", right: "FE80::/10", why: "Auto-generated on every IPv6 interface for local-link NDP and routing next hops; never routed." },
      { left: "Unique Local Address (ULA)", right: "FC00::/7", why: "Private internal IPv6 addresses (commonly FD00::/8) analogous to RFC 1918 IPv4 space." },
      { left: "Multicast", right: "FF00::/8", why: "Replaces broadcasts in IPv6 for one-to-many delivery (e.g., FF02::1 All Nodes)." },
      { left: "Loopback", right: "::1/128", why: "Equivalent to IPv4 127.0.0.1 for testing the local host TCP/IP stack." }
    ],
    explanation: "Memorize these 5 prefixes so you can instantly classify any IPv6 address on the exam.",
    tip: "FE80 = Local. FF00 = Multicast ('FF' for Flooding/Fan-out). 2000::/3 = Internet."
  },
  {
    id: "MX-03",
    domain: "d3",
    subtopic: "Administrative Distance",
    difficulty: "medium",
    type: "matching",
    objective: "3.2",
    prompt: "Match each Cisco IOS routing source to its default Administrative Distance (AD).",
    pairs: [
      { left: "Connected Interface", right: "0", why: "Directly attached subnets are the most trusted source of truth (AD 0)." },
      { left: "Static Route", right: "1", why: "Manually defined routes beat all dynamic routing protocols by default (AD 1)." },
      { left: "eBGP", right: "20", why: "External BGP between Autonomous Systems has AD 20 (lower than IGPs)." },
      { left: "Internal EIGRP", right: "90", why: "Internal EIGRP routes have AD 90, beating OSPF (110) and RIP (120)." },
      { left: "OSPF", right: "110", why: "All OSPFv2/v3 routes default to AD 110." },
      { left: "RIP", right: "120", why: "Legacy distance-vector RIP defaults to AD 120." }
    ],
    explanation: "When a router learns the EXACT same prefix from multiple routing sources, the source with the LOWEST Administrative Distance wins installation in the RIB.",
    tip: "C=0, S=1, eBGP=20, EIGRP=90, OSPF=110, IS-IS=115, RIP=120."
  },
  {
    id: "MX-04",
    domain: "d6",
    subtopic: "Configuration Management",
    difficulty: "medium",
    type: "matching",
    objective: "6.5",
    prompt: "Match each network automation tool to its defining architectural characteristic.",
    pairs: [
      { left: "Ansible", right: "Agentless, Push, YAML Playbooks", why: "Connects over SSH/NETCONF with no agent on switches/routers using human-readable YAML." },
      { left: "Puppet", right: "Agent-based, Pull, Manifests (DSL)", why: "Clients periodically pull desired state over TCP 8140 from manifests." },
      { left: "Chef", right: "Agent-based, Pull, Ruby Recipes/Cookbooks", why: "Uses Ruby cookbooks/recipes pulled by client agents." },
      { left: "Terraform", right: "Declarative IaC, HCL (.tf), State file", why: "Provisions cloud & network infrastructure declaratively while tracking state." }
    ],
    explanation: "CCNA v1.1 regularly tests distinguishing Ansible, Puppet, Chef, and Terraform by agent model, push/pull direction, and file format.",
    tip: "Only Ansible is famously Agentless + Push + YAML. Terraform = IaC provisioning (HCL)."
  },
  {
    id: "MX-05",
    domain: "d2",
    subtopic: "Spanning Tree (STP)",
    difficulty: "medium",
    type: "matching",
    objective: "2.5",
    prompt: "Match each Spanning Tree / Layer 2 concept to its exact behavior or IEEE standard.",
    pairs: [
      { left: "802.1Q", right: "4-byte VLAN Trunk Tag", why: "Standard Ethernet VLAN tagging with 12-bit VLAN ID and 3-bit CoS priority." },
      { left: "802.1w (RSTP)", right: "Discarding, Learning, Forwarding", why: "Rapid STP merges Disabled/Blocking/Listening into Discarding for fast convergence." },
      { left: "802.1AB (LLDP)", right: "Vendor-neutral Neighbor Discovery", why: "Open-standard counterpart to Cisco-proprietary CDP." },
      { left: "BPDU Guard", right: "Err-disables port on any BPDU", why: "Protects PortFast access ports from rogue switches plugged into user jacks." },
      { left: "LACP (802.3ad)", right: "Active / Passive EtherChannel", why: "Open-standard link aggregation requiring at least one side in Active mode." }
    ],
    explanation: "Matching IEEE standards to their exact features eliminates easy CCNA confusion.",
    tip: "Q = Tagging, w = Rapid STP, AB = LLDP, X = Port Auth, ad/AX = LACP."
  },
  {
    id: "MX-06",
    domain: "d6",
    subtopic: "REST APIs & HTTP",
    difficulty: "easy",
    type: "matching",
    objective: "6.4",
    prompt: "Match each HTTP status code or method to its REST API meaning.",
    pairs: [
      { left: "GET", right: "Read existing resource", why: "Retrieves data safely and idempotently without modifying server state." },
      { left: "POST", right: "Create a new resource", why: "Submits data to create a brand-new object (not idempotent)." },
      { left: "PUT", right: "Replace entire resource", why: "Overwrites the full target resource representation (idempotent)." },
      { left: "401 Unauthorized", right: "Missing or invalid auth token", why: "Server does not know who you are—re-authenticate or fix X-Auth-Token." },
      { left: "403 Forbidden", right: "Authenticated but no permission", why: "Server knows who you are, but your role lacks access to this action." }
    ],
    explanation: "CRUD + HTTP status codes appear in virtually every CCNA Automation section.",
    tip: "401 = Who are you? (Login). 403 = I know you, stay out! (Role/ACL)."
  },

  // --- ORDERING / SEQUENCE QUESTIONS ---
  {
    id: "OR-01",
    domain: "d1",
    subtopic: "OSI & TCP/IP Model",
    difficulty: "easy",
    type: "ordering",
    objective: "1.5",
    prompt: "Arrange the data encapsulation PDUs in exact order from **Layer 4 (Transport)** down to **Layer 1 (Physical)** as a sending host prepares data for transmission.",
    items: [
      "Data (Application Payload)",
      "Segment (Layer 4 Header + Data)",
      "Packet (Layer 3 IP Header + Segment)",
      "Frame (Layer 2 MAC Header + Packet + FCS)",
      "Bits (Physical 1s and 0s on wire)"
    ],
    explanation: "As data moves down the OSI stack, each layer adds its own header (and Layer 2 adds an FCS trailer). On the receiver, de-encapsulation strips headers in reverse order.",
    tip: "Going down: Data → Segment → Packet → Frame → Bits!"
  },
  {
    id: "OR-02",
    domain: "d4",
    subtopic: "DHCP",
    difficulty: "easy",
    type: "ordering",
    objective: "4.3",
    prompt: "Put the four DHCPv4 lease acquisition messages (DORA) in exact chronological order from start to finish.",
    items: [
      "DHCPDISCOVER (Client broadcast)",
      "DHCPOFFER (Server offers IP lease)",
      "DHCPREQUEST (Client accepts chosen offer)",
      "DHCPACK (Server confirms & commits lease)"
    ],
    explanation: "A client with no IP broadcasts Discover (UDP 67). Servers reply Offer (UDP 68). Client broadcasts Request naming the selected server. Chosen server sends ACK finalizing the lease.",
    tip: "D-O-R-A: Discover → Offer → Request → Acknowledge."
  },
  {
    id: "OR-03",
    domain: "d3",
    subtopic: "OSPFv2",
    difficulty: "hard",
    type: "ordering",
    objective: "3.4",
    prompt: "Arrange the OSPFv2 neighbor adjacency states in exact progression from initial startup to full LSDB synchronization.",
    items: [
      "Down (No Hellos received)",
      "Init (Hello seen, own RID not yet listed)",
      "2-Way (Bidirectional; DR/BDR elected)",
      "ExStart (Master/Slave & MTU check)",
      "Exchange (DBD summary headers exchanged)",
      "Loading (LSR / LSU / LSAck full details)",
      "Full (Identical LSDBs synchronized)"
    ],
    explanation: "Memorizing OSPF states lets you pinpoint failures instantly: stuck in Init = one-way traffic/ACL; stuck in ExStart = MTU mismatch; 2-Way between DROthers = NORMAL!",
    tip: "Mnemonic: **D**own **I**n **2** **E**xams **E**arly **L**ets **F**ail → Down, Init, 2-Way, ExStart, Exchange, Loading, Full."
  },
  {
    id: "OR-04",
    domain: "d1",
    subtopic: "TCP vs UDP",
    difficulty: "easy",
    type: "ordering",
    objective: "1.5",
    prompt: "Put the steps of a TCP three-way handshake followed by the first client data transmission in order.",
    items: [
      "Client sends SYN (Seq = x)",
      "Server responds SYN-ACK (Seq = y, Ack = x+1)",
      "Client sends ACK (Ack = y+1)",
      "Client begins transmitting HTTP/SSH application data"
    ],
    explanation: "TCP is connection-oriented: both endpoints synchronize initial sequence numbers before any application payload is reliably exchanged.",
    tip: "SYN → SYN-ACK → ACK (and remember each SYN consumes 1 imaginary sequence number!)."
  },
  {
    id: "OR-05",
    domain: "d3",
    subtopic: "OSPFv2",
    difficulty: "medium",
    type: "ordering",
    objective: "3.4",
    prompt: "Order the OSPF Router ID (RID) selection criteria from **highest precedence (checked first)** to **lowest precedence (checked last)**.",
    items: [
      "Manually configured `router-id A.B.C.D`",
      "Highest IPv4 address on an active Loopback interface",
      "Highest IPv4 address on an active physical interface"
    ],
    explanation: "If none of the three exists (no IPv4 addresses configured at all), the OSPF process refuses to start until an address or manual `router-id` is assigned.",
    tip: "Remember: Manual → Loopback (highest) → Physical (highest)!"
  },
  {
    id: "OR-06",
    domain: "d5",
    subtopic: "Security Concepts",
    difficulty: "medium",
    type: "ordering",
    objective: "5.2",
    prompt: "Arrange the recommended **Cisco IOS SSH v2 configuration steps** on a fresh router in logical dependency order.",
    items: [
      "Configure non-default `hostname` and `ip domain-name`",
      "Create local user with `username admin secret <pass>`",
      "Generate keys with `crypto key generate rsa modulus 2048`",
      "Enforce protocol with `ip ssh version 2`",
      "Restrict `line vty 0 4` with `login local` and `transport input ssh`"
    ],
    explanation: "RSA key generation fails without a hostname and domain name. Configuring `login local` + `transport input ssh` last avoids locking out active sessions before SSH is ready.",
    tip: "Always generate RSA keys AFTER setting hostname and domain-name, and keep a console backup!"
  },

  // --- TRUE / FALSE SCENARIO QUESTIONS ---
  {
    id: "TF-01",
    domain: "d3",
    subtopic: "OSPFv2",
    difficulty: "easy",
    type: "truefalse",
    objective: "3.4",
    prompt: "True or False: Two directly connected routers must use the **same OSPF Process ID** (for example, both `router ospf 1`) in order to form a neighbor adjacency.",
    options: [
      { id: "A", text: "True", why: "Incorrect! Process ID is strictly locally significant on each router. R1 running `router ospf 1` and R2 running `router ospf 100` form a full adjacency as long as Area ID, timers, subnet, auth, and MTU match." },
      { id: "B", text: "False", why: "Correct! OSPF Process ID is ONLY locally significant—it does NOT travel inside Hello packets and does NOT need to match between neighbors." }
    ],
    correct: ["B"],
    explanation: "Unlike EIGRP's Autonomous System number (which MUST match), the OSPF Process ID only separates multiple independent OSPF processes on the same router.",
    tip: "OSPF Process ID = Local. OSPF Area ID = Must match!"
  },
  {
    id: "TF-02",
    domain: "d2",
    subtopic: "Spanning Tree (STP)",
    difficulty: "medium",
    type: "truefalse",
    objective: "2.5",
    prompt: "True or False: On a single Layer 2 switch running Rapid PVST+, **every port on the Root Bridge** is in the **Designated** role and Forwarding state (assuming no loopback cables).",
    options: [
      { id: "A", text: "True", why: "Correct! The Root Bridge never has a Root Port (its path cost to itself is 0). All of its active, non-looped-back ports are Designated ports in the Forwarding state." },
      { id: "B", text: "False", why: "Incorrect! Every normal active port on the Root Bridge acts as a Designated port forwarding traffic downward into the topology." }
    ],
    correct: ["A"],
    explanation: "One quick way to spot the Root Bridge in `show spanning-tree`: zero Root ports, Root ID equals Bridge ID (`This bridge is the root`), and every port shows `Desg FWD` (unless two ports are cabled into the same hub/switch segment causing a Backup port).",
    tip: "Look for `This bridge is the root` in `show spanning-tree`!"
  },
  {
    id: "TF-03",
    domain: "d5",
    subtopic: "ACLs (Access Control Lists)",
    difficulty: "easy",
    type: "truefalse",
    objective: "5.6",
    prompt: "True or False: You can apply **multiple** inbound IPv4 ACLs simultaneously on the same router interface (for example, both `access-group 10 in` and `access-group 101 in`).",
    options: [
      { id: "A", text: "True", why: "Incorrect! IOS replaces the previous ACL when you apply a second one in the same direction on an interface." },
      { id: "B", text: "False", why: "Correct! A router interface allows at most **one ACL per protocol, per direction** (e.g., 1 IPv4 inbound + 1 IPv4 outbound + 1 IPv6 inbound + 1 IPv6 outbound)." }
    ],
    correct: ["B"],
    explanation: "Rule of One: Per interface, per protocol (IPv4/IPv6), per direction (in/out) — maximum ONE ACL.",
    tip: "If you need multiple rules inbound on Gi0/0, combine them all inside a single ACL!"
  },
  {
    id: "TF-04",
    domain: "d1",
    subtopic: "IPv4 Subnetting",
    difficulty: "medium",
    type: "truefalse",
    objective: "1.6",
    prompt: "True or False: The IPv4 address `172.31.255.100` is a valid RFC 1918 private address, whereas `172.32.0.10` is a public IPv4 address.",
    options: [
      { id: "A", text: "True", why: "Correct! The Class B RFC 1918 private range is `172.16.0.0/12`, covering `172.16.0.0` through `172.31.255.255`. `172.32.x.x` is public." },
      { id: "B", text: "False", why: "Incorrect! `172.31.255.100` is right inside the upper end of `172.16.0.0–172.31.255.255`, and `172.32.0.10` lies just outside it in public space." }
    ],
    correct: ["A"],
    explanation: "Always double-check the upper boundary of `172.16.0.0/12`: it stops at `172.31.255.255`, NOT `172.255.255.255`!",
    tip: "RFC 1918 boundaries: 10.0–10.255, 172.16–172.31, 192.168–192.168."
  },
  {
    id: "TF-05",
    domain: "d4",
    subtopic: "Syslog",
    difficulty: "medium",
    type: "truefalse",
    objective: "4.5",
    prompt: "True or False: In Syslog, severity level **7 (Debugging)** represents a **more critical** system emergency than severity level **2 (Critical)**.",
    options: [
      { id: "A", text: "True", why: "Incorrect! Syslog numbers run in reverse urgency: **0** is the most severe (Emergency / system unusable) and **7** is the least severe (Debugging)." },
      { id: "B", text: "False", why: "Correct! Lower numbers = higher severity. Level 2 (Critical) is far more urgent than Level 7 (Debugging)." }
    ],
    correct: ["B"],
    explanation: "0=Emergency (worst!), 1=Alert, 2=Critical, 3=Error, 4=Warning, 5=Notification, 6=Informational, 7=Debugging (least severe / noisiest).",
    tip: "Think: Alert level 0 = 'DROP EVERYTHING, SYSTEM IS DEAD!'"
  },
  {
    id: "TF-06",
    domain: "d6",
    subtopic: "REST APIs & HTTP",
    difficulty: "easy",
    type: "truefalse",
    objective: "6.4",
    prompt: "True or False: In JSON syntax, object keys must be enclosed in **double quotes** (`\"key\"`), and comments starting with `#` are allowed.",
    options: [
      { id: "A", text: "True", why: "Incorrect! Half right: JSON keys DO require double quotes, BUT standard JSON does NOT allow comments (`#` or `//`). YAML supports `#` comments!" },
      { id: "B", text: "False", why: "Correct! JSON requires double-quoted keys/strings, forbids trailing commas, and strictly forbids comments (`#` or `//`)." }
    ],
    correct: ["B"],
    explanation: "YAML supports `#` comments and unquoted keys; standard JSON requires double quotes and forbids comments altogether.",
    tip: "Need comments in a config/playbook? Use YAML (or XML `<!-- -->`), NOT JSON!"
  }
]);
