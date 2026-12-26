window.CCNA_QUESTIONS = (window.CCNA_QUESTIONS || []).concat([
  {
    id: "D6-01",
    domain: "d6",
    subtopic: "SDN & Control Plane",
    difficulty: "easy",
    type: "single",
    objective: "6.2",
    prompt: "In Software-Defined Networking (SDN), which plane of a network device is centralized into the SDN controller to make network-wide routing and policy decisions?",
    options: [
      { id: "A", text: "Data plane (Forwarding plane)", why: "The data plane stays on each physical switch/router hardware (ASICs) to forward packets at line rate." },
      { id: "B", text: "Control plane", why: "Correct! SDN decouples the **control plane** (the brain that computes paths and builds forwarding tables) from the distributed data plane hardware." },
      { id: "C", text: "Power plane", why: "There is no SDN 'power plane'." },
      { id: "D", text: "Physical plane", why: "Cables and optics remain physically distributed across every rack." }
    ],
    correct: ["B"],
    explanation: "Three device planes: **Control Plane** (brain: OSPF, STP, BGP, centralized in SDN controller), **Data Plane** (muscle: CEF/TCAM/ASIC packet forwarding), **Management Plane** (admin access: SSH, SNMP, REST API, Syslog).",
    tip: "Northbound API (Controller ↔ Apps/Scripts, e.g., REST/JSON). Southbound API (Controller ↔ Switches/Routers, e.g., OpenFlow, NETCONF, CLI)."
  },
  {
    id: "D6-02",
    domain: "d6",
    subtopic: "Cisco Catalyst Center (DNA)",
    difficulty: "medium",
    type: "single",
    objective: "6.3",
    prompt: "What is the primary distinction between **Cisco Catalyst Center (formerly DNA Center)** and traditional CLI-based campus network management?",
    options: [
      { id: "A", text: "Catalyst Center only supports Layer 2 unmanaged switches", why: "False. Catalyst Center manages enterprise Catalyst switches, routers, and WLCs/APs." },
      { id: "B", text: "Catalyst Center provides centralized intent-based automation, Assurance telemetry, and REST APIs (Northbound) for the entire campus fabric", why: "Correct! It translates high-level business intent into consistent device configs, provides AI-driven Assurance health monitoring, and exposes a Northbound REST API for programmatic automation." },
      { id: "C", text: "Catalyst Center completely replaces Ethernet cables with Wi-Fi", why: "Incorrect—it manages both wired and wireless infrastructure." },
      { id: "D", text: "Catalyst Center requires manually SSHing into every switch individually", why: "Eliminating repetitive per-device SSH CLI edits is the whole reason Catalyst Center exists!" }
    ],
    correct: ["B"],
    explanation: "Key Cisco Catalyst Center (DNA Center) pillars: **Design** (hierarchy/IP pools), **Policy** (security/QoS), **Provision** (Plug-and-Play/templates), and **Assurance** (health scores/telemetry/path trace).",
    tip: "Remember: Northbound API = Apps/Python → Catalyst Center (REST). Southbound = Catalyst Center → Network Devices (NETCONF/SNMP/SSH)."
  },
  {
    id: "D6-03",
    domain: "d6",
    subtopic: "REST APIs & HTTP",
    difficulty: "easy",
    type: "single",
    objective: "6.4",
    prompt: "Which HTTP method maps to the **Read** operation in CRUD when querying a network controller's REST API for a list of interfaces?",
    options: [
      { id: "A", text: "`POST`", why: "`POST` maps to **Create** (creating a brand-new resource)." },
      { id: "B", text: "`GET`", why: "Correct! `GET` retrieves/reads existing data from a REST API endpoint without modifying server state." },
      { id: "C", text: "`PUT`", why: "`PUT` maps to **Update / Replace** an entire existing resource." },
      { id: "D", text: "`DELETE`", why: "`DELETE` removes an existing resource." }
    ],
    correct: ["B"],
    explanation: "CRUD ↔ HTTP REST API mapping: **C**reate = `POST`, **R**ead = `GET`, **U**pdate = `PUT` (full replace) / `PATCH` (partial update), **D**elete = `DELETE`.",
    tip: "HTTP Status codes: `200 OK`, `201 Created`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `500 Internal Server Error`."
  },
  {
    id: "D6-04",
    domain: "d6",
    subtopic: "REST APIs & HTTP",
    difficulty: "medium",
    type: "single",
    objective: "6.4",
    prompt: "A Python script sends a REST API `GET` request to Cisco Catalyst Center and receives HTTP status code **`401 Unauthorized`**. What is the most likely issue?",
    options: [
      { id: "A", text: "The API endpoint URL path does not exist", why: "A nonexistent URL returns `404 Not Found`." },
      { id: "B", text: "The request succeeded and created a new resource", why: "Successful creation returns `201 Created` (or `200 OK`)." },
      { id: "C", text: "Authentication credentials or the `X-Auth-Token` header is missing, invalid, or expired", why: "Correct! HTTP `401` means the server rejected the request because it lacks valid authentication credentials/tokens." },
      { id: "D", text: "The controller suffered an internal database crash", why: "Server-side crashes return `5xx` errors (e.g., `500 Internal Server Error` or `503 Service Unavailable`)." }
    ],
    correct: ["C"],
    explanation: "Distinguish `401` vs `403`: **`401 Unauthorized`** = unauthenticated (bad/missing token or password). **`403 Forbidden`** = authenticated, but lacks role permission to perform that action.",
    tip: "HTTP ranges: `2xx` Success, `3xx` Redirect, `4xx` Client error (your request!), `5xx` Server error."
  },
  {
    id: "D6-05",
    domain: "d6",
    subtopic: "Data Formats (JSON/XML/YAML)",
    difficulty: "easy",
    type: "single",
    objective: "6.6",
    prompt: "Examine the snippet below. Which structured data format is displayed?",
    exhibit: "{\n  \"device\": \"R1-Edge\",\n  \"mgmt_ip\": \"10.0.0.1\",\n  \"vlans\": [10, 20, 30],\n  \"enabled\": true\n}",
    options: [
      { id: "A", text: "XML", why: "XML uses angle-bracket opening/closing tags like `<device>R1-Edge</device>`." },
      { id: "B", text: "JSON", why: "Correct! JSON (JavaScript Object Notation) uses curly braces `{}` for objects, square brackets `[]` for arrays, double-quoted keys, and colons for key:value pairs." },
      { id: "C", text: "YAML", why: "YAML relies on indentation (spaces, never tabs) and dashes `-` for lists, typically without surrounding curly braces or quoted keys." },
      { id: "D", text: "CSV", why: "CSV is flat comma-separated spreadsheet rows without nested objects/arrays." }
    ],
    correct: ["B"],
    explanation: "Quick spotter guide: **JSON** = `{ \"key\": \"value\" }` and `[1, 2]`. **XML** = `<tag>value</tag>`. **YAML** = indentation + `key: value` + `- list item` (very popular in Ansible playbooks!).",
    tip: "JSON trap: JSON does NOT allow comments (`//` or `#`) or trailing commas, and keys MUST use double quotes!"
  },
  {
    id: "D6-06",
    domain: "d6",
    subtopic: "Data Formats (JSON/XML/YAML)",
    difficulty: "easy",
    type: "single",
    objective: "6.6",
    prompt: "Which data serialization format relies strictly on **whitespace indentation** (spaces) and is the native format for writing **Ansible playbooks**?",
    options: [
      { id: "A", text: "JSON", why: "JSON ignores whitespace/indentation and uses braces `{}` and brackets `[]`." },
      { id: "B", text: "XML", why: "XML relies on explicit opening/closing tags (`<item>...</item>`)." },
      { id: "C", text: "YAML", why: "Correct! YAML (YAML Ain't Markup Language) is human-readable, uses spaces for hierarchy, supports `#` comments, and powers Ansible playbooks and Kubernetes manifests." },
      { id: "D", text: "HTML", why: "HTML is a web page markup language, not Ansible's playbook serialization format." }
    ],
    correct: ["C"],
    explanation: "YAML files begin with `---` (optional document start), use spaces (never tabs) for nesting, `key: value` for dictionaries, and `- item` for lists.",
    tip: "Remember: **A**nsible = **Y**AML (playbooks). REST APIs = usually **J**SON (lightweight). NETCONF = **X**ML."
  },
  {
    id: "D6-07",
    domain: "d6",
    subtopic: "Configuration Management",
    difficulty: "medium",
    type: "single",
    objective: "6.5",
    prompt: "Which automation tool is **agentless** (connects over SSH/NETCONF without installing agent software on switches/routers), uses a **push** model, and defines tasks in **YAML playbooks**?",
    options: [
      { id: "A", text: "Puppet", why: "Puppet uses a **pull** model (TCP 8140), requires an **agent** (normally), and writes **manifests** in its own Ruby-based DSL." },
      { id: "B", text: "Chef", why: "Chef uses a **pull** model, requires an **agent**, and writes **recipes/cookbooks** in Ruby." },
      { id: "C", text: "Ansible", why: "Correct! Ansible is **agentless**, uses a **push** model over SSH/API, and runs **YAML playbooks**—making it the most popular tool for Cisco IOS automation." },
      { id: "D", text: "SNMP Trap Daemon", why: "SNMP traps receive alerts from devices; they are not an automation/configuration management tool." }
    ],
    correct: ["C"],
    explanation: "CCNA Config Management Trio:\n• **Ansible**: Agentless | Push | SSH | **YAML** (Playbooks)\n• **Puppet**: Agent (usually) | Pull | TCP 8140 | Ruby DSL (Manifests)\n• **Chef**: Agent | Pull | TCP 443/HTTPS | Ruby (Recipes/Cookbooks)",
    tip: "Exam favorite: 'Agentless + YAML + Push + Playbooks' = **Ansible** every single time!"
  },
  {
    id: "D6-08",
    domain: "d6",
    subtopic: "Configuration Management",
    difficulty: "medium",
    type: "multi",
    objective: "6.5",
    prompt: "Which TWO statements accurately describe **Puppet** compared to **Ansible**? (Choose two.)",
    options: [
      { id: "A", text: "Puppet primarily uses a pull-based model where clients periodically check the Puppet master/server", why: "Correct! Puppet agents check in (pull) on a schedule (default 30 minutes) over TCP 8140 to enforce desired state." },
      { id: "B", text: "Puppet is completely agentless on every platform", why: "Incorrect. Puppet is traditionally agent-based (agentless is Ansible's hallmark trait)." },
      { id: "C", text: "Puppet uses declarative manifests written in its own DSL (Ruby-based) rather than YAML playbooks", why: "Correct! Puppet describes the desired end state in manifests (`.pp` files); Ansible uses YAML playbooks." },
      { id: "D", text: "Puppet runs strictly over UDP port 69 (TFTP)", why: "Incorrect. Puppet communicates securely via HTTPS/TLS on TCP port 8140." },
      { id: "E", text: "Puppet cannot enforce idempotency", why: "Incorrect! All major config management tools (Ansible, Puppet, Chef) aim for idempotency (running the same config twice produces no unwanted side effects)." }
    ],
    correct: ["A", "C"],
    explanation: "Both Puppet and Chef are traditionally agent-based pull models using Ruby/DSL files, whereas Ansible is agentless push using YAML.",
    tip: "Vocabulary check: **Idempotent** = applying the exact same playbook/manifest repeatedly yields the exact same desired state without breaking anything."
  },
  {
    id: "D6-09",
    domain: "d6",
    subtopic: "Configuration Management",
    difficulty: "medium",
    type: "single",
    objective: "6.5",
    prompt: "What does the term **idempotency** mean in network automation (e.g., Ansible playbooks)?",
    options: [
      { id: "A", text: "Encrypting SSH credentials inside a vault file", why: "That describes secrets management (e.g., Ansible Vault), not idempotency." },
      { id: "B", text: "Running the same automation task multiple times produces the exact same desired state without making duplicate or destructive changes", why: "Correct! If VLAN 20 already exists, an idempotent task reports `ok` (unchanged) instead of throwing an error or duplicating configuration." },
      { id: "C", text: "Requiring a manual reboot after every CLI command", why: "Incorrect—idempotency reduces disruption, not increases it." },
      { id: "D", text: "Converting JSON responses into XML", why: "That is serialization format translation, not idempotency." }
    ],
    correct: ["B"],
    explanation: "Idempotency guarantees safe repeatability. For example, sending a `PUT` request twice sets the exact same resource state (idempotent), whereas sending a `POST` request twice may create two duplicate objects (not idempotent).",
    tip: "HTTP idempotency: `GET`, `PUT`, `DELETE` = idempotent. `POST` = NOT idempotent!"
  },
  {
    id: "D6-10",
    domain: "d6",
    subtopic: "Terraform & IaC",
    difficulty: "medium",
    type: "single",
    objective: "6.5",
    prompt: "In CCNA v1.1 Automation & Programmability, what is **Terraform** primarily used for?",
    options: [
      { id: "A", text: "Replacing OSPF and BGP inside campus switches", why: "Terraform is an Infrastructure-as-Code (IaC) provisioning tool, not a routing protocol." },
      { id: "B", text: "Declarative Infrastructure-as-Code (IaC) provisioning of cloud and network infrastructure using HCL (HashiCorp Configuration Language) and state files", why: "Correct! Terraform excels at provisioning/destroying infrastructure (VPCs, subnets, firewalls, cloud networks, switches via providers) declaratively using `.tf` HCL files and tracking real-world state." },
      { id: "C", text: "Capturing live Wireshark packet traces", why: "Packet capture uses SPAN/ERSPAN/Wireshark/tcpdump." },
      { id: "D", text: "Replacing Wi-Fi WLC CAPWAP tunnels", why: "Terraform does not carry wireless client tunnels." }
    ],
    correct: ["B"],
    explanation: "Added in CCNA 200-301 v1.1: **Terraform** (by HashiCorp) is declarative IaC using HCL (`.tf`), tracking resource lifecycle in a state file (`terraform.tfstate`). Workflow: `terraform init` → `plan` → `apply`.",
    tip: "Terraform = Provisioning Infrastructure (HCL + state file). Ansible = Configuring devices (YAML + agentless push)."
  },
  {
    id: "D6-11",
    domain: "d6",
    subtopic: "REST APIs & HTTP",
    difficulty: "medium",
    type: "cli",
    objective: "6.4",
    prompt: "CLI / Written Answer: Enter the exact HTTP method used in a REST API to **partially update** only a single field (like an interface description) without replacing the entire resource object.",
    exhibit: "PUT   -> Replace entire resource\n?     -> Partially update specific field(s)",
    acceptedAnswers: ["PATCH"],
    placeholder: "Type the HTTP method (e.g. GET)",
    hint: "5 letters, starts with P!",
    explanation: "`PATCH` modifies only the supplied fields of an existing resource, whereas `PUT` replaces the entire resource representation (omitted fields can be wiped or reset to defaults).",
    wrongExamples: [
      { answer: "PUT", why: "Replaces the ENTIRE resource representation instead of partially updating a single field." },
      { answer: "POST", why: "Creates a new resource rather than updating an existing one." },
      { answer: "GET", why: "Read-only—never updates a resource." }
    ],
    tip: "Update verbs: `PUT` = Full overwrite. `PATCH` = Partial tweak!"
  },
  {
    id: "D6-12",
    domain: "d6",
    subtopic: "SDN & Control Plane",
    difficulty: "easy",
    type: "single",
    objective: "6.2",
    prompt: "In an SDN architecture, what is the role of the **Southbound Interface (SBI)**?",
    options: [
      { id: "A", text: "Exposes APIs upward to user-facing automation apps and Python scripts", why: "That describes the **Northbound Interface (NBI)** (e.g., REST APIs)." },
      { id: "B", text: "Allows the SDN controller to communicate downward with physical/virtual switches and routers to push policies and read state", why: "Correct! Southbound protocols (OpenFlow, NETCONF, RESTCONF, OpFlex, SNMP, SSH) connect the controller to underlying network devices." },
      { id: "C", text: "Connects end-user laptops directly to corporate SaaS apps", why: "End-user traffic stays on the data plane; it never traverses an SDN southbound interface." },
      { id: "D", text: "Encrypts Wi-Fi client frames over the air", why: "That is WPA2/WPA3 on the wireless radio interface." }
    ],
    correct: ["B"],
    explanation: "Mental picture: Apps/Dashboards on TOP → **Northbound API** (REST/JSON) → **SDN Controller** (Center) → **Southbound API** (OpenFlow/NETCONF/RESTCONF/CLI) → Switches & Routers on BOTTOM.",
    tip: "Compass trick: **N**orth = **N**etwork **A**pps (top). **S**outh = **S**witches/routers (bottom)."
  }
]);
