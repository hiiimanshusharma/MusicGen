import sys, json, collections, re
import networkx as nx
from networkx.readwrite import json_graph
from graphify.cluster import cluster, score_all
from graphify.analyze import god_nodes, surprising_connections, suggest_questions
from graphify.report import generate
from graphify.export import to_html
from pathlib import Path

# Load graph from the exported graph.json
graph_data = json.loads(Path('graphify-out/graph.json').read_text())
G = json_graph.node_link_graph(graph_data, edges='links')

# Recompute communities and cohesion
communities = cluster(G)
cohesion = score_all(G, communities)

detection = {"total_files": 85, "total_words": 30769}

# Common stop words to ignore when looking for descriptive names
stopwords = {
    'py', 'tsx', 'ts', 'js', 'frontend', 'backend', 'src', 'app', 'api', 
    'components', 'models', 'services', 'utils', 'tests', 'test', 'integration', 
    'unit', 'page', 'route', 'index', 'main', 'config', 'init', 'handler', 'request', 'response'
}

labels = {}
for cid, nodes in communities.items():
    if not nodes:
        labels[cid] = f"Community {cid}"
        continue
    
    # Extract all descriptive words from node IDs
    words = []
    for node in nodes:
        parts = re.sub(r'([a-z])([A-Z])', r'\1 \2', node).split('_')
        for part in parts:
            for word in part.split(' '):
                word_lower = word.lower().strip()
                if word_lower and word_lower not in stopwords and len(word_lower) > 2:
                    words.append(word_lower)
    
    if words:
        counter = collections.Counter(words)
        top_words = [w for w, count in counter.most_common(2)]
        name = " ".join(top_words).title()
        
        if 'ui' in words or 'form' in words or 'button' in words:
            labels[cid] = f"{name} UI"
        else:
            labels[cid] = f"{name} Module"
    else:
        labels[cid] = f"Core {cid}"

questions = suggest_questions(G, communities, labels)
tokens = {'input': 0, 'output': 0}
gods = god_nodes(G)
surprises = surprising_connections(G, communities)

report = generate(G, communities, cohesion, labels, gods, surprises, detection, tokens, '.', suggested_questions=questions)
Path('graphify-out/GRAPH_REPORT.md').write_text(report, encoding='utf-8')
Path('graphify-out/.graphify_labels.json').write_text(json.dumps({str(k): v for k, v in labels.items()}))

to_html(G, communities, 'graphify-out/graph.html', community_labels=labels)
print('Communities renamed based on code content! Graph and report updated.')
for cid, label in list(labels.items())[:10]:
    print(f' - Community {cid} -> {label}')
