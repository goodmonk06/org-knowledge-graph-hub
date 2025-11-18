#!/usr/bin/env node

import pool from '../db/pool';
import { logger } from '../lib/logger';
import nodeService from '../services/node.service';
import tagService from '../services/tag.service';
import activityService from '../services/activity.service';

const commands = {
  stats: async () => {
    logger.info('Fetching database statistics...');

    const result = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM nodes) as nodes,
        (SELECT COUNT(*) FROM edges) as edges,
        (SELECT COUNT(*) FROM tags) as tags,
        (SELECT COUNT(*) FROM activities) as activities,
        (SELECT COUNT(*) FROM comments) as comments,
        (SELECT COUNT(*) FROM bookmarks) as bookmarks
    `);

    const stats = result.rows[0];

    console.log('\n═══════════════════════════════════════');
    console.log('   Knowledge Graph Statistics');
    console.log('═══════════════════════════════════════');
    console.log(`  Nodes:      ${stats.nodes}`);
    console.log(`  Edges:      ${stats.edges}`);
    console.log(`  Tags:       ${stats.tags}`);
    console.log(`  Activities: ${stats.activities}`);
    console.log(`  Comments:   ${stats.comments}`);
    console.log(`  Bookmarks:  ${stats.bookmarks}`);
    console.log('═══════════════════════════════════════\n');

    await pool.end();
  },

  'list-nodes': async (type?: string) => {
    logger.info('Listing nodes...');

    const nodes = type
      ? await nodeService.listNodes(type as any)
      : await nodeService.listNodes();

    console.log(`\nFound ${nodes.length} nodes:\n`);

    for (const node of nodes.slice(0, 20)) {
      console.log(`  [${node.type}] ${node.name} (${node.id})`);
    }

    if (nodes.length > 20) {
      console.log(`\n  ... and ${nodes.length - 20} more`);
    }

    console.log('');
    await pool.end();
  },

  'list-tags': async () => {
    logger.info('Listing tags...');

    const tags = await tagService.listTags();
    const stats = await tagService.getTagStats();

    console.log(`\nFound ${tags.length} tags:\n`);

    for (const tag of tags) {
      const count = stats[tag.name] || 0;
      console.log(`  ${tag.name} (${count} nodes) - ${tag.color}`);
    }

    console.log('');
    await pool.end();
  },

  'recent-activity': async (limit?: string) => {
    const limitNum = limit ? parseInt(limit, 10) : 10;
    logger.info(`Fetching ${limitNum} recent activities...`);

    const activities = await activityService.getRecentActivities(limitNum);

    console.log(`\nRecent ${activities.length} activities:\n`);

    for (const activity of activities) {
      const time = new Date(activity.created_at).toLocaleString();
      const actor = activity.actor_name || 'system';
      console.log(`  [${time}] ${actor} ${activity.action} ${activity.entity_type} ${activity.entity_id.substring(0, 8)}...`);
    }

    console.log('');
    await pool.end();
  },

  'export-json': async () => {
    logger.info('Exporting graph to JSON...');

    const nodesResult = await pool.query('SELECT * FROM nodes');
    const edgesResult = await pool.query('SELECT * FROM edges');
    const tagsResult = await pool.query('SELECT * FROM tags');

    const data = {
      nodes: nodesResult.rows,
      edges: edgesResult.rows,
      tags: tagsResult.rows,
      exported_at: new Date().toISOString(),
    };

    console.log(JSON.stringify(data, null, 2));

    await pool.end();
  },

  help: async () => {
    console.log(`
Knowledge Graph CLI

Usage: npm run cli -- <command> [args]

Commands:
  stats                  Show database statistics
  list-nodes [type]      List all nodes (optionally filter by type)
  list-tags              List all tags
  recent-activity [n]    Show recent activity (default: 10)
  export-json            Export entire graph as JSON
  help                   Show this help message

Examples:
  npm run cli -- stats
  npm run cli -- list-nodes person
  npm run cli -- recent-activity 20
  npm run cli -- export-json > graph.json
    `);
  },
};

async function main() {
  const args = process.argv.slice(2);
  const command = args[0] || 'help';
  const commandArgs = args.slice(1);

  if (command in commands) {
    await (commands as any)[command](...commandArgs);
  } else {
    console.error(`Unknown command: ${command}`);
    console.log('Run "npm run cli -- help" for usage information');
    process.exit(1);
  }
}

main().catch((error) => {
  logger.error(error, 'CLI command failed');
  process.exit(1);
});
